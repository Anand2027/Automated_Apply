import { defineConfig } from '@playwright/test';
import * as fs from 'node:fs';

const storageStatePath = process.env.STORAGE_STATE_PATH ?? 'storage_state.json';
const useStorageState = process.env.USE_STORAGE_STATE !== 'false';
const hasSession =
  useStorageState && fs.existsSync(storageStatePath) && fs.statSync(storageStatePath).size > 2;
const slowMo = Number.parseInt(process.env.SLOW_MO ?? '2000', 10) || 0;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    headless: process.env.HEADLESS !== 'false',
    launchOptions: {
      slowMo,
    },
    storageState: hasSession ? storageStatePath : undefined,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
});
