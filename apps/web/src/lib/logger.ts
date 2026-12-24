import { env } from '@/env';

const LEVELS = ['debug', 'info', 'warn', 'error'] as const;
type Level = (typeof LEVELS)[number];
type Fields = { event: string } & Record<string, unknown>;

function serialize(_key: string, value: unknown): unknown {
  return value instanceof Error
    ? { name: value.name, message: value.message, stack: value.stack }
    : value;
}

function write(level: Level, fields: Fields): void {
  if (LEVELS.indexOf(level) < LEVELS.indexOf(env.LOG_LEVEL)) return;
  const line = { timestamp: new Date().toISOString(), level, ...fields };
  process.stdout.write(`${JSON.stringify(line, serialize)}\n`);
}

/** One JSON line per event. Never pass CV content, emails, names, file names, or tokens. */
export const logger = {
  debug: (fields: Fields): void => write('debug', fields),
  info: (fields: Fields): void => write('info', fields),
  warn: (fields: Fields): void => write('warn', fields),
  error: (fields: Fields): void => write('error', fields),
};
