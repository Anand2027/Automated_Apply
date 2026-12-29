import { expect, type Page } from '@playwright/test';
import * as fs from 'node:fs';
import { NAUKRI_SELECTORS } from '../naukri.locators.js';
import type { AppConfig } from './env.config.js';
import { logger } from './logger.helper.js';
import { dismissAnyPopup, registerPopupHandlers } from './popup.helper.js';

export class ProfilePage {
  constructor(private readonly page: Page) {}

  get viewProfileLink() {
    return this.page.getByRole('link', { name: NAUKRI_SELECTORS.profile.viewProfileLinkName });
  }

  get dobInput() {
    return this.page.getByRole('textbox', { name: NAUKRI_SELECTORS.profile.dobInputName });
  }

  get saveButton() {
    return this.page.getByRole('button', { name: NAUKRI_SELECTORS.profile.saveButtonName });
  }

  get resumeHeading() {
    return this.page.getByRole('heading', {
      name: NAUKRI_SELECTORS.profile.resumeHeadingName,
      exact: true,
    });
  }

  get deleteResumeIcon() {
    return this.page.locator(NAUKRI_SELECTORS.profile.deleteResumeIcon);
  }

  get uploadResumeButton() {
    return this.page.getByRole('button', {
      name: NAUKRI_SELECTORS.profile.uploadResumeButtonName,
    });
  }

  get resumeFileInput() {
    return this.page.locator(NAUKRI_SELECTORS.profile.resumeFileInput);
  }

  editProfileIcon(profileName: string) {
    return this.page.getByRole('heading', { name: profileName }).locator('img');
  }

  async openViewProfile(): Promise<void> {
    await registerPopupHandlers(this.page);
    await dismissAnyPopup(this.page);
    logger.info('Opening View profile page');
    await this.viewProfileLink.click();
    await dismissAnyPopup(this.page);
    await expect(this.resumeHeading).toBeVisible({ timeout: 20_000 });
  }

  async updateDob(profileName: string, dobValue: string): Promise<void> {
    logger.info(`Updating DOB to "${dobValue}"`);
    await this.editProfileIcon(profileName).click();
    await this.dobInput.click();
    await this.dobInput.fill(dobValue);
    await this.saveButton.click();
    await this.page.waitForTimeout(1_000);
  }

  async refreshProfileByTogglingDob(config: AppConfig): Promise<void> {
    await this.updateDob(config.profileName, config.dobTemp);
    await this.updateDob(config.profileName, config.dobActual);
    logger.info(`DOB restored to "${config.dobActual}"`);
  }

  async replaceResume(config: AppConfig): Promise<void> {
    if (!fs.existsSync(config.resumePath)) {
      throw new Error(
        `Resume file not found at "${config.resumePath}". Place "${config.resumeFileName}" in the project root or update RESUME_PATH in .env.`
      );
    }

    await expect(this.resumeHeading).toBeVisible();

    if (await this.deleteResumeIcon.isVisible().catch(() => false)) {
      logger.info('Deleting existing resume');
      await this.deleteResumeIcon.click();
      await this.page.waitForTimeout(1_000);
    }

    logger.info(`Uploading resume: ${config.resumeFileName}`);
    await this.resumeFileInput.setInputFiles(config.resumePath);
    await expect(this.page.getByText(config.resumeFileName)).toBeVisible({ timeout: 25_000 });
    logger.info(`Verified uploaded resume "${config.resumeFileName}" is visible`);
  }
}
