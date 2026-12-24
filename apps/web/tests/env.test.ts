import { describe, expect, it } from 'vitest';

import { parseEnv } from '@/env';

const valid = {
  DATABASE_URL: 'postgresql://cfitu:s3cret@db:5432/cfit?schema=public',
  AUTH_SECRET: 'a'.repeat(32),
  CV_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString('base64'),
  ADMIN_EMAILS: 'Admin@Example.com, ops@example.com',
  INTERNAL_API_TOKEN: 'b'.repeat(64),
  PARSER_URL: 'http://parser:8001',
  MATCHER_URL: 'http://matcher:8002',
  SCRAPER_URL: 'http://scraper:8003',
};

describe('parseEnv', () => {
  it('fills the documented defaults and normalises values', () => {
    const env = parseEnv({ ...valid, REVIEW_TIMEOUT_MS: '1234', AUTH_URL: '' });

    expect(env).toMatchObject({
      AUTH_URL: 'http://localhost:3000',
      AUTH_TRUST_HOST: true,
      LOG_LEVEL: 'info',
      ADMIN_EMAILS: ['admin@example.com', 'ops@example.com'],
      PARSER_TIMEOUT_TEXT_MS: 6000,
      PARSER_TIMEOUT_OCR_MS: 20000,
      SCRAPE_TIMEOUT_MS: 3000,
      SCORE_TIMEOUT_MS: 2000,
      REVIEW_TIMEOUT_MS: 1234,
      RANK_TIMEOUT_MS: 45000,
      ANALYSIS_BUDGET_MS: 10000,
    });
    expect(env.CV_ENCRYPTION_KEY).toHaveLength(32);
  });

  it.each(Object.keys(valid))('names %s when it is empty', (name) => {
    expect(() => parseEnv({ ...valid, [name]: '' })).toThrow(`${name} (kosong)`);
  });

  it('rejects a key of the wrong length without printing it', () => {
    const shortKey = Buffer.alloc(16, 9).toString('base64');

    expect(() => parseEnv({ ...valid, CV_ENCRYPTION_KEY: shortKey })).toThrow(
      /^Variabel environment bermasalah: CV_ENCRYPTION_KEY \(tidak valid\)$/,
    );
  });
});
