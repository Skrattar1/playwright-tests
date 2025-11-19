import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/tests',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'html',
    use: {
        baseURL: 'https://github.com',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        viewport: { width: 1920, height: 1080 }
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
    ],
    expect: {
        toHaveScreenshot: {
            maxDiffPixels: 100,
            threshold: 0.2
        }
    }
});