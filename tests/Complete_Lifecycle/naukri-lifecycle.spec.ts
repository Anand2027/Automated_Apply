import { expect, test } from '@playwright/test';
import { loadConfig } from '../../src/SELECTORS_and_LOCATORS/TS_files/env.config.js';
import { logger } from '../../src/SELECTORS_and_LOCATORS/TS_files/logger.helper.js';
import { NAUKRI_URLS } from '../../src/SELECTORS_and_LOCATORS/naukri.locators.js';
// import { LoginPage } from '../../src/SELECTORS_and_LOCATORS/TS_files/login.page.js';
import { ProfilePage } from '../../src/SELECTORS_and_LOCATORS/TS_files/profile.page.js';
import { dismissAnyPopup, registerPopupHandlers } from '../../src/SELECTORS_and_LOCATORS/TS_files/popup.helper.js';

test.describe('Naukri Complete Lifecycle', () => {
  const config = loadConfig();

  test.beforeEach(async () => {
    logger.info('Starting complete Naukri lifecycle test');
  });

  test.afterEach(async ({}, testInfo) => {
    // Logout disabled to keep stored session active across runs.
    logger.info(`Finished "${testInfo.title}" with status: ${testInfo.status}`);
  });

  test('refresh profile DOB and re-upload resume using stored session', async ({ page }) => {
    const profilePage = new ProfilePage(page);

    await registerPopupHandlers(page);

    await test.step('Open Naukri dashboard with stored session', async () => {
      await page.goto(NAUKRI_URLS.dashboard, { waitUntil: 'domcontentloaded', timeout: 45_000 });
      await dismissAnyPopup(page);

      const currentUrl = page.url().toLowerCase();
      expect(
        currentUrl.includes('login'),
        'Stored session expired or missing! Run "npm run save-session" locally and update storage_state.json / GitHub STORAGE_STATE secret.'
      ).toBe(false);

      const bodyText = ((await page.textContent('body').catch(() => '')) ?? '').toLowerCase();
      expect(
        bodyText.includes('403 forbidden') || bodyText.includes('access denied'),
        'Blocked by Naukri bot check / 403 Forbidden.'
      ).toBe(false);
    });

    await test.step('Open View profile page', async () => {
      await profilePage.openViewProfile();
    });

    await test.step('Refresh profile by toggling DOB and restoring original value', async () => {
      await profilePage.refreshProfileByTogglingDob(config);
    });

    await test.step('Delete existing resume and re-upload PDF', async () => {
      await profilePage.replaceResume(config);
    });
  });
});
