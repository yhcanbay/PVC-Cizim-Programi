import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.E2E_ADMIN_PASSWORD) throw new Error('Set E2E_ADMIN_PASSWORD for a disposable test backend.');
const origin = 'http://127.0.0.1:5173';
try {
    await fetch(origin, { signal: AbortSignal.timeout(1000) });
    throw new Error('Port 5173 is already occupied; stop the existing frontend before this test.');
} catch (error) {
    if (error.message.startsWith('Port 5173')) throw error;
}
const vite = spawn(process.execPath, [fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url)), 'preview', '--host', '127.0.0.1', '--port', '5173', '--strictPort'], { stdio: 'inherit', windowsHide: true });
let worker;
function stop() { worker?.kill(); vite.kill(); }
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
try {
    let ready = false;
    for (let attempt = 0; attempt < 60; attempt++) {
        if (vite.exitCode !== null) throw new Error('Preview server stopped before becoming ready.');
        try { if ((await fetch(origin, { signal: AbortSignal.timeout(1000) })).ok) { ready = true; break; } } catch { /* Startup polling only. */ }
        await new Promise(resolve => setTimeout(resolve, 250));
    }
    if (!ready) throw new Error('Preview server did not become ready.');
    worker = spawn(process.execPath, [fileURLToPath(new URL('../node_modules/@playwright/test/cli.js', import.meta.url)), 'test', ...process.argv.slice(2)], { stdio: 'inherit', windowsHide: true, env: { ...process.env, E2E_EXTERNAL_WEB_SERVER: '1' } });
    process.exitCode = await new Promise((resolve, reject) => { worker.once('error', reject); worker.once('exit', code => resolve(code ?? 1)); });
} finally {
    vite.kill();
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
}
