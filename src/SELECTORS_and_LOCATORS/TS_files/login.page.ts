import { expect, type Page } from '@playwright/test';
import { NAUKRI_SELECTORS, NAUKRI_URLS } from '../naukri.locators.js';
import type { AppConfig } from './env.config.js';
import { logger } from './logger.helper.js';
import { dismissAnyPopup, registerPopupHandlers } from './popup.helper.js';

export class LoginPage {
  constructor(private readonly page: Page) {}

  get brandLink() {
    return this.page.getByRole('link', { name: NAUKRI_SELECTORS.auth.brandLinkName }).first();
  }

  get loginLink() {
    return this.page.getByRole('link', { name: NAUKRI_SELECTORS.auth.loginLinkName });
  }

  get loginModal() {
    return this.page.getByText(NAUKRI_SELECTORS.auth.loginModalText);
  }

  get emailInput() {
    return this.page.getByRole('textbox', { name: NAUKRI_SELECTORS.auth.emailInputName });
  }

  get passwordInput() {
    return this.page.getByRole('textbox', { name: NAUKRI_SELECTORS.auth.passwordInputName });
  }

  get submitButton() {
    return this.page.getByRole('button', {
      name: NAUKRI_SELECTORS.auth.submitButtonName,
      exact: true,
    });
  }

  async openHomePage(): Promise<void> {
    await registerPopupHandlers(this.page);
    logger.info(`Navigating to ${NAUKRI_URLS.home}`);
    await this.page.goto(NAUKRI_URLS.home, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await dismissAnyPopup(this.page);
    await expect(this.brandLink).toBeVisible();
  }

  async openLoginDrawer(): Promise<void> {
    logger.info('Clicking Login button');
    await this.loginLink.click();
    await expect(this.loginModal).toBeVisible();
  }

  async login(config: AppConfig): Promise<void> {
    if (!config.naukriEmail || !config.naukriPassword) {
      throw new Error(
        'Missing NAUKRI_EMAIL or NAUKRI_PASSWORD in .env. Please fill them locally before running login.'
      );
    }

    await this.openHomePage();
    await this.openLoginDrawer();

    logger.info('Filling credentials from .env');
    await this.emailInput.click();
    await this.emailInput.fill(config.naukriEmail);
    await this.passwordInput.click();
    await this.passwordInput.fill(config.naukriPassword);
    await this.submitButton.click();

    await this.verifyLoggedIn(config.profileName);
  }

  async verifyLoggedIn(profileName: string): Promise<void> {
    logger.info(`Verifying dashboard shows profile name: ${profileName}`);
    await this.page.waitForTimeout(1_000);
    await dismissAnyPopup(this.page);
    await expect(this.page.getByText(profileName).first()).toBeVisible({ timeout: 25_000 });
  }

  async logout(): Promise<void> {
    await dismissAnyPopup(this.page);
    const loginAlreadyVisible = await this.loginLink.isVisible().catch(() => false);
    if (loginAlreadyVisible) {
      logger.info('Already logged out — skipping logout.');
      return;
    }

    const drawerIcon = this.page.locator(NAUKRI_SELECTORS.auth.profileDrawerIcon).first();
    const drawerVisible = await drawerIcon.isVisible({ timeout: 5_000 }).catch(() => false);
    if (!drawerVisible) {
      logger.warn('Profile drawer icon not visible — could not trigger logout automatically.');
      return;
    }

    logger.info('Opening profile menu to log out...');
    await drawerIcon.click();

    const logoutBtn = this.page.locator(NAUKRI_SELECTORS.auth.logoutButton).first();
    await logoutBtn.waitFor({ state: 'visible', timeout: 10_000 });
    await logoutBtn.click();

    await expect(this.loginLink).toBeVisible({ timeout: 20_000 });
    logger.info('Logged out cleanly.');
  }
}
