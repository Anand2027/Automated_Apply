type LogLevel = 'INFO' | 'WARN' | 'ERROR';

const isVerbose = process.env.VERBOSE_LOGS === 'true';

function write(level: LogLevel, message: string, meta?: unknown): void {
  if (level === 'INFO' && !isVerbose) return;

  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level}]`;

  if (meta !== undefined) {
    console.log(prefix, message, meta);
  } else {
    console.log(prefix, message);
  }
}

export const logger = {
  info: (message: string, meta?: unknown) => write('INFO', message, meta),
  warn: (message: string, meta?: unknown) => write('WARN', message, meta),
  error: (message: string, meta?: unknown) => write('ERROR', message, meta),
};
