import { PrismaPg } from '@prisma/adapter-pg';

import { env } from '@/env';
import { PrismaClient } from '@/generated/prisma/client';

// ponytail: one client per module load. Cache it on globalThis if `next dev` is ever used
// against a real database, because hot reload would open a new pool each time.
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  // The default format quotes query arguments, which would put PII in the log.
  errorFormat: 'minimal',
});
