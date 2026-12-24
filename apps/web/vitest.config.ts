import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/**/*.test.ts'],
    // Dummy values, so modules that read `env` can be imported.
    env: {
      LOG_LEVEL: 'error',
      DATABASE_URL: 'postgresql://user:password@localhost:5432/test',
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
