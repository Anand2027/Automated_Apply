import { test } from '@playwright/test';
import { loadConfig } from '../../../src/SELECTORS_and_LOCATORS/TS_files/env.config.js';
import { LoginPage } from '../../../src/SELECTORS_and_LOCATORS/TS_files/login.page.js';
import { ProfilePage } from '../../../src/SELECTORS_and_LOCATORS/TS_files/profile.page.js';

test.describe('Modular Naukri - Profile Update', () => {
  const config = loadConfig();

  test.afterEach(async ({ page }) => {
    await new LoginPage(page).logout();
  });

  test('refreshes profile by toggling DOB and restoring original DOB', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const profilePage = new ProfilePage(page);

    await loginPage.login(config);
    await profilePage.openViewProfile();
    await profilePage.refreshProfileByTogglingDob(config);
  });
});
