import { chromium, type BrowserContext, type Page } from 'playwright';
import * as fs from 'node:fs';
import * as readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { loadConfig, type AppConfig } from '../SELECTORS_and_LOCATORS/TS_files/env.config.js';
import { logger } from '../SELECTORS_and_LOCATORS/TS_files/logger.helper.js';
import { NAUKRI_SELECTORS, NAUKRI_URLS } from '../SELECTORS_and_LOCATORS/naukri.locators.js';

export function hasSavedSession(storageStatePath: string): boolean {
  return fs.existsSync(storageStatePath) && fs.statSync(storageStatePath).size > 2;
}

export async function openAndClickLogin(page: Page, config: AppConfig): Promise<void> {
  logger.info(`Opening ${NAUKRI_URLS.home}`);
  await page.goto(NAUKRI_URLS.home, { waitUntil: 'domcontentloaded', timeout: 45_000 });

  logger.info('Clicking homepage Login button...');
  const loginBtn = page.locator(NAUKRI_SELECTORS.auth.loginButtonFallback).first();
  await loginBtn.waitFor({ state: 'visible', timeout: 15_000 });
  await loginBtn.click();

  const emailField = page.locator(NAUKRI_SELECTORS.auth.emailInputFallback).first();
  await emailField.waitFor({ state: 'visible', timeout: 15_000 });

  if (config.naukriEmail && config.naukriPassword) {
    logger.info('Filling NAUKRI_EMAIL and NAUKRI_PASSWORD from .env...');
    await emailField.fill(config.naukriEmail);
    await page.locator(NAUKRI_SELECTORS.auth.passwordInputFallback).first().fill(config.naukriPassword);
    await page.locator(NAUKRI_SELECTORS.auth.submitButtonFallback).first().click();
    logger.info('Submitted login form. Complete any OTP/CAPTCHA if prompted.');
  } else {
    logger.info('Login popup is open. Fill .env credentials or log in manually.');
  }
}

export async function isSessionAuthenticated(context: BrowserContext): Promise<boolean> {
  const page = await context.newPage();
  try {
    await page.goto(NAUKRI_URLS.dashboard, {
      waitUntil: 'domcontentloaded',
      timeout: 30_000,
    });
    await page.waitForTimeout(2_000);

    const url = page.url().toLowerCase();
    if (url.includes('/nlogin/login') || url.includes('login')) {
      return false;
    }

    const bodyText = (await page.textContent('body').catch(() => '')) ?? '';
    if (bodyText.toLowerCase().includes('access denied') || bodyText.includes('403 Forbidden')) {
      logger.warn('Received potential bot-check or access denied response.');
      return false;
    }

    return true;
  } finally {
    await page.close();
  }
}

export async function saveSessionInteractive(config: AppConfig): Promise<void> {
  const browser = await chromium.launch({ headless: false, slowMo: 300 });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    await openAndClickLogin(page, config);

    const rl = readline.createInterface({ input, output });
    await rl.question('लॉगिन पूरा होने के बाद यहाँ Enter दबाएँ ताकि session सेव हो जाए: ');
    rl.close();

    await context.storageState({ path: config.storageStatePath });
    logger.info(`Session saved securely to ${config.storageStatePath}`);
  } finally {
    await browser.close();
  }
}

async function runCli(): Promise<void> {
  const config = loadConfig();
  const mode = process.argv[2] ?? '--check';

  if (mode === '--save') {
    await saveSessionInteractive(config);
    return;
  }

  if (!hasSavedSession(config.storageStatePath)) {
    logger.warn(
      `No session file found at ${config.storageStatePath}. Run "npm run save-session" first.`
    );
    process.exitCode = 1;
    return;
  }

  const browser = await chromium.launch({ headless: config.headless });
  try {
    const context = await browser.newContext({ storageState: config.storageStatePath });
    const valid = await isSessionAuthenticated(context);
    if (valid) {
      logger.info('Saved session appears valid.');
    } else {
      logger.warn('Saved session is expired or blocked. Re-run "npm run save-session" locally.');
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

const isDirectExecution =
  process.argv[1]?.endsWith('session.ts') || process.argv[1]?.endsWith('session.js');
if (isDirectExecution) {
  runCli().catch((err) => {
    logger.error('Session command failed', err);
    process.exit(1);
  });
}
