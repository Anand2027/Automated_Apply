import type { Page } from '@playwright/test';
import { NAUKRI_SELECTORS } from '../naukri.locators.js';
import { logger } from './logger.helper.js';

const registeredPages = new WeakSet<Page>();

/**
 * Tries to close any visible promotional / ad modal (such as Naukri Campus VOICE'26)
 * without failing the test if no popup is present.
 */
export async function dismissAnyPopup(page: Page): Promise<boolean> {
  // 1. Check known close button selectors
  for (const selector of NAUKRI_SELECTORS.popups.closeButtons) {
    const closeBtn = page.locator(selector).first();
    const isVisible = await closeBtn.isVisible().catch(() => false);
    if (isVisible) {
      logger.info(`Dismissing popup using selector: ${selector}`);
      await closeBtn.click({ timeout: 3_000 }).catch(() => {});
      await page.waitForTimeout(400);
      return true;
    }
  }

  // 2. Fallback for the Naukri Campus VOICE'26 modal (top-right 'X' icon without standard aria-label)
  const promoHeading = page
    .getByText(/you['’]re enrolled|take your test now|voice['’]?26/i)
    .first();
  if (await promoHeading.isVisible().catch(() => false)) {
    logger.info("Detected Naukri Campus VOICE'26 promo popup — pressing Escape and trying top-right close icon.");
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(300);

    if (await promoHeading.isVisible().catch(() => false)) {
      const container = promoHeading.locator(
        'xpath=ancestor::div[contains(@class,"modal") or contains(@class,"popup") or contains(@class,"dialog") or @role="dialog"][1]'
      );
      const closeCandidate = container
        .locator('button, svg, img, span, div')
        .filter({ hasNotText: /\w{3,}/ })
        .first();
      if (await closeCandidate.isVisible().catch(() => false)) {
        await closeCandidate.click({ force: true, timeout: 3_000 }).catch(() => {});
      } else {
        // Click top-right area of the visible modal card where the 'X' icon sits
        const box = await promoHeading.boundingBox().catch(() => null);
        if (box) {
          const vp = page.viewportSize();
          if (vp) {
            await page.mouse.click(vp.width - 70, 75).catch(() => {});
          }
        }
      }
    }

    await page.waitForTimeout(400);
    return true;
  }

  return false;
}

/**
 * Registers Playwright locator handlers so unexpected promo overlays are automatically
 * dismissed whenever Playwright attempts to interact with the page.
 */
export async function registerPopupHandlers(page: Page): Promise<void> {
  if (registeredPages.has(page)) return;
  registeredPages.add(page);

  const promoOverlay = page.getByText(/you['’]re enrolled|take your test now|voice['’]?26/i).first();
  await page.addLocatorHandler(promoOverlay, async () => {
    logger.info("Auto-handling unexpected Naukri Campus VOICE'26 popup...");
    await dismissAnyPopup(page);
  });

  const genericCrossIcon = page.locator('.crossIcon').first();
  await page.addLocatorHandler(genericCrossIcon, async () => {
    logger.info('Auto-handling Naukri .crossIcon popup...');
    await genericCrossIcon.click({ timeout: 3_000 }).catch(() => {});
  });
}
