import type { Page } from '@playwright/test';
import { NAUKRI_SELECTORS } from '../naukri.locators.js';
import { logger } from './logger.helper.js';

const registeredPages = new WeakSet<Page>();

/**
 * Closes any visible promotional / ad modal overlay without closing
 * legitimate drawers like Login or Profile Edit.
 */
export async function dismissAnyPopup(page: Page): Promise<boolean> {
  // Don't touch anything if the Login modal is currently open
  const loginModalOpen = await page
    .getByText(NAUKRI_SELECTORS.auth.loginModalText)
    .isVisible()
    .catch(() => false);
  if (loginModalOpen) return false;

  const overlay = page.locator('#portal .layover-screen').first();
  if (await overlay.isVisible().catch(() => false)) {
    const closeBtn = page.locator('#portal button[aria-label*="close" i]').first();
    if (await closeBtn.isVisible().catch(() => false)) {
      logger.info('Dismissing #portal promo popup...');
      await closeBtn.click({ timeout: 3_000 }).catch(() => {});
    } else {
      logger.info('Detected #portal .layover-screen overlay — pressing Escape.');
      await page.keyboard.press('Escape').catch(() => {});
    }
    await page.waitForTimeout(300);
    return true;
  }

  return false;
}

/**
 * Registers Playwright locator handlers strictly scoped to promo overlays
 * (never global close buttons, so Login/Edit drawers are never closed).
 */
export async function registerPopupHandlers(page: Page): Promise<void> {
  if (registeredPages.has(page)) return;
  registeredPages.add(page);

  const portalOverlay = page.locator('#portal .layover-screen').first();
  await page.addLocatorHandler(
    portalOverlay,
    async () => {
      const closeBtn = page.locator('#portal button[aria-label*="close" i]').first();
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click({ timeout: 3_000 }).catch(() => {});
      } else {
        await page.keyboard.press('Escape').catch(() => {});
      }
    },
    { noWaitAfter: true }
  );

  const genericCrossIcon = page.locator('.crossIcon').first();
  await page.addLocatorHandler(
    genericCrossIcon,
    async () => {
      await genericCrossIcon.click({ timeout: 3_000 }).catch(() => {});
    },
    { noWaitAfter: true }
  );
}
