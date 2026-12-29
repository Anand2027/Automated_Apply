import { test } from '@playwright/test';
import { loadConfig } from '../../src/SELECTORS_and_LOCATORS/TS_files/env.config.js';
import { logger } from '../../src/SELECTORS_and_LOCATORS/TS_files/logger.helper.js';
import { LoginPage } from '../../src/SELECTORS_and_LOCATORS/TS_files/login.page.js';
import { ProfilePage } from '../../src/SELECTORS_and_LOCATORS/TS_files/profile.page.js';

test.describe('Naukri Complete Lifecycle', () => {
  const config = loadConfig();

  test.beforeEach(async () => {
    logger.info('Starting complete Naukri lifecycle test');
  });

  test.afterEach(async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);
    await loginPage.logout().catch((err) => {
      logger.warn('Logout cleanup encountered an issue', err);
    });
    logger.info(`Finished "${testInfo.title}" with status: ${testInfo.status}`);
  });

  test('login, refresh profile DOB, and re-upload resume', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const profilePage = new ProfilePage(page);

    await test.step('Login to Naukri using .env credentials', async () => {
      await loginPage.login(config);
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
