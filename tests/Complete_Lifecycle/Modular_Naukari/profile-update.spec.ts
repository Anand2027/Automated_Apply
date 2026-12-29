import { test } from '@playwright/test';
import { loadConfig } from '../../../src/SELECTORS_and_LOCATORS/TS_files/env.config.js';
import { NAUKRI_URLS } from '../../../src/SELECTORS_and_LOCATORS/naukri.locators.js';
// import { LoginPage } from '../../../src/SELECTORS_and_LOCATORS/TS_files/login.page.js';
import { ProfilePage } from '../../../src/SELECTORS_and_LOCATORS/TS_files/profile.page.js';
import { dismissAnyPopup, registerPopupHandlers } from '../../../src/SELECTORS_and_LOCATORS/TS_files/popup.helper.js';

test.describe('Modular Naukri - Profile Update', () => {
  const config = loadConfig();

  // Logout disabled to keep saved session active across runs:
  // test.afterEach(async ({ page }) => {
  //   await new LoginPage(page).logout();
  // });

  test('refreshes profile by toggling DOB and restoring original DOB', async ({ page }) => {
    const profilePage = new ProfilePage(page);

    await registerPopupHandlers(page);
    await page.goto(NAUKRI_URLS.dashboard, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await dismissAnyPopup(page);
    await profilePage.openViewProfile();
    await profilePage.refreshProfileByTogglingDob(config);
  });
});
