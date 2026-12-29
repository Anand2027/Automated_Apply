import { test } from '@playwright/test';
import { loadConfig } from '../../../src/SELECTORS_and_LOCATORS/TS_files/env.config.js';
import { LoginPage } from '../../../src/SELECTORS_and_LOCATORS/TS_files/login.page.js';

test.describe('Modular Naukri - Login', () => {
  const config = loadConfig();

  test.afterEach(async ({ page }) => {
    await new LoginPage(page).logout();
  });

  test('logs into Naukri and verifies dashboard profile name', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(config);
  });
});
