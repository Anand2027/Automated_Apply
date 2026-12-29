import * as fs from 'node:fs';
import * as path from 'node:path';

export interface AppConfig {
  naukriEmail: string;
  naukriPassword: string;
  profileName: string;
  dobTemp: string;
  dobActual: string;
  resumePath: string;
  resumeFileName: string;
  headless: boolean;
  storageStatePath: string;
  requestDelayMs: number;
}

function loadDotEnv(envPath = '.env'): void {
  const fullPath = path.resolve(process.cwd(), envPath);
  if (!fs.existsSync(fullPath)) return;

  const content = fs.readFileSync(fullPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function loadConfig(): AppConfig {
  loadDotEnv();

  const resumeRaw = (process.env.RESUME_PATH ?? 'Anand_Resume_NP.pdf').trim();
  const resolvedResume = path.resolve(process.cwd(), resumeRaw);

  return {
    naukriEmail: (process.env.NAUKRI_EMAIL ?? '').trim(),
    naukriPassword: process.env.NAUKRI_PASSWORD ?? '',
    profileName: (process.env.PROFILE_NAME ?? 'Anand Swaroop Gupta').trim(),
    dobTemp: (process.env.DOB_TEMP ?? '02 / 02 / 2008').trim(),
    dobActual: (process.env.DOB_ACTUAL ?? '02 / 02 / 2004').trim(),
    resumePath: resolvedResume,
    resumeFileName: path.basename(resolvedResume),
    headless: parseBoolean(process.env.HEADLESS, true),
    storageStatePath: path.resolve(
      process.cwd(),
      process.env.STORAGE_STATE_PATH ?? 'storage_state.json'
    ),
    requestDelayMs: parsePositiveInt(process.env.REQUEST_DELAY_MS, 2000),
  };
}
