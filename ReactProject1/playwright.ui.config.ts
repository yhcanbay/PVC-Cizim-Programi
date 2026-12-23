import { defineConfig } from '@playwright/test';

const origin = 'http://127.0.0.1:4199';
const vite = 'node node_modules/vite/bin/vite.js';

/** Interface tests with a simulated API; they need no backend or database. */
export default defineConfig({
    testDir: './tests/ui',
    outputDir: './test-results/ui',
    timeout: 45_000,
    fullyParallel: true,
    workers: 3,
    reporter: 'line',
    use: {
        baseURL: origin,
        channel: process.env.CI ? undefined : 'chrome',
        headless: true,
        screenshot: 'only-on-failure',
    },
    webServer: {
        command: `${vite} build && ${vite} preview --host 127.0.0.1 --port 4199 --strictPort`,
        url: origin,
        timeout: 120_000,
        reuseExistingServer: false,
    },
});
