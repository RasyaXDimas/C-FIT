import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Not Prisma's env(): it throws when the variable is missing, and `prisma generate`
  // runs during the image build, where there is no DATABASE_URL.
  datasource: { url: process.env.DATABASE_URL },
});
