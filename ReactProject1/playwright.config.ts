import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    testIgnore: 'ui/**', // Backend-free tests: npm run test:ui
    timeout: 90_000,
    workers: 1,
    reporter: 'line',
    use: {
        baseURL: 'http://127.0.0.1:5173',
        channel: process.env.CI ? undefined : 'chrome',
        headless: true,
        trace: 'off',
        screenshot: 'only-on-failure',
        launchOptions: { args: ['--no-sandbox', '--disable-gpu', '--disable-software-rasterizer'] },
    },
    webServer: process.env.E2E_EXTERNAL_WEB_SERVER ? undefined : {
        command: 'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 5173 --strictPort',
        url: 'http://127.0.0.1:5173',
        reuseExistingServer: false,
    },
});
