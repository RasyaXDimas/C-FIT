import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/**/*.test.ts'],
    // next-auth imports `next/headers`; inlining lets tests replace that module for it too.
    server: { deps: { inline: ['next-auth'] } },
    // Dummy values, except the database: CI provides a migrated one.
    env: {
      LOG_LEVEL: 'error',
      DATABASE_URL:
        process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/postgres',
      AUTH_SECRET: 'x'.repeat(32),
      CV_ENCRYPTION_KEY: Buffer.alloc(32, 1).toString('base64'),
      ADMIN_EMAILS: 'admin@example.com',
      INTERNAL_API_TOKEN: 'x'.repeat(32),
      PARSER_URL: 'http://parser:8001',
      MATCHER_URL: 'http://matcher:8002',
      SCRAPER_URL: 'http://scraper:8003',
    },
  },
});
