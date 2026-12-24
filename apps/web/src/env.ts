import { z } from 'zod';

const milliseconds = (fallback: number) => z.coerce.number().int().positive().default(fallback);

// Defaults must equal project-docs/09-ops/env-config.md §7.
// Vendor keys are absent on purpose: only `matcher` and `scraper` may hold them.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  AUTH_SECRET: z.string().min(32),
  AUTH_URL: z.url({ protocol: /^https?$/ }).default('http://localhost:3000'),
  AUTH_TRUST_HOST: z.stringbool().default(true),
  CV_ENCRYPTION_KEY: z
    .base64()
    .refine((value) => Buffer.from(value, 'base64').length === 32)
    .transform((value) => Buffer.from(value, 'base64')),
  ADMIN_EMAILS: z.string().transform((value) =>
    value
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  ),
  INTERNAL_API_TOKEN: z.string().min(32),
  PARSER_URL: z.url({ protocol: /^https?$/ }),
  MATCHER_URL: z.url({ protocol: /^https?$/ }),
  SCRAPER_URL: z.url({ protocol: /^https?$/ }),
  PARSER_TIMEOUT_TEXT_MS: milliseconds(6000),
  PARSER_TIMEOUT_OCR_MS: milliseconds(20000),
  SCRAPE_TIMEOUT_MS: milliseconds(3000),
  SCORE_TIMEOUT_MS: milliseconds(2000),
  REVIEW_TIMEOUT_MS: milliseconds(30000),
  RANK_TIMEOUT_MS: milliseconds(45000),
  ANALYSIS_BUDGET_MS: milliseconds(10000),
});

export type Env = z.infer<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  // Compose passes an unset variable as an empty string, so both mean "missing".
  const present = Object.fromEntries(Object.entries(source).filter(([, value]) => value?.trim()));
  const result = schema.safeParse(present);
  if (result.success) return result.data;

  // Names only. A value here could be a secret, and this message goes to the log.
  const names = [...new Set(result.error.issues.map((issue) => String(issue.path[0])))];
  const problems = names.map((name) => `${name} (${name in present ? 'tidak valid' : 'kosong'})`);
  throw new Error(`Variabel environment bermasalah: ${problems.join(', ')}`);
}

// `next build` evaluates route modules in an image build that has no environment.
export const env: Env =
  process.env.NEXT_PHASE === 'phase-production-build' ? ({} as Env) : parseEnv(process.env);
