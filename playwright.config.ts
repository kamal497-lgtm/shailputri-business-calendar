import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against a throwaway server on ports 3030/3031 with an in-memory database,
 * so they never touch your real data or the dev servers on 3020/3021.
 */
const WEB = 3030;
const API = 3031;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${WEB}`,
    timezoneId: 'Asia/Kolkata',
    locale: 'en-IN',
    trace: 'off',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1400, height: 900 } } },
  ],
  webServer: {
    command: 'npm run build -w apps/web && npx tsx apps/api/src/server.ts',
    url: `http://127.0.0.1:${API}/api/v1/health`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      NODE_ENV: 'test', SERVE_WEB: 'true', WEB_PORT: String(WEB), API_PORT: String(API), API_HOST: '127.0.0.1',
      WEB_ORIGIN: `http://127.0.0.1:${WEB}`, API_PUBLIC_URL: `http://127.0.0.1:${API}`, DATA_DIR: 'memory://',
      SCHEDULER_INTERVAL_MS: '600000', GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '', ZOOM_CLIENT_ID: '', ZOOM_CLIENT_SECRET: '', SMTP_HOST: '',
    },
  },
});
