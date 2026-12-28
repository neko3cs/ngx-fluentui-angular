import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const port = Number(process.env['E2E_PORT'] || 4201);
const baseURL = `http://localhost:${port}`;

// macOS TCC can block Playwright's bundled Firefox from reading ~/Library/Application Support/Firefox.
const firefoxLaunchOptions =
  process.platform === 'darwin' && !process.env['MOZ_APP_DATA']
    ? {
        env: {
          ...process.env,
          MOZ_APP_DATA: join(tmpdir(), 'playwright-firefox-app-data'),
          MOZ_LOCAL_APP_DATA: join(tmpdir(), 'playwright-firefox-local-app-data'),
        },
      }
    : undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        ...(firefoxLaunchOptions ? { launchOptions: firefoxLaunchOptions } : {}),
      },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: `PORT=${port} NG_ALLOWED_HOSTS=localhost node dist/demo/server/server.mjs`,
    url: baseURL,
    reuseExistingServer: !process.env['CI'],
    timeout: 30_000,
  },
});
