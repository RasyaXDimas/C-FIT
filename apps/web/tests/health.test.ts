import { beforeEach, expect, it, vi } from 'vitest';

import { GET } from '@/app/api/health/route';

const queryRaw = vi.hoisted(() => vi.fn());
vi.mock('@/lib/db', () => ({ prisma: { $queryRaw: queryRaw } }));

// Braces matter: Vitest runs a function returned from beforeEach as cleanup.
beforeEach(() => {
  queryRaw.mockReset();
});

it('answers ok when the database responds', async () => {
  queryRaw.mockResolvedValue([{ '?column?': 1 }]);

  const response = await GET();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ data: { status: 'ok' }, error: null });
});

it('answers 503 in the error envelope, without internal detail', async () => {
  queryRaw.mockRejectedValue(new Error('connect ECONNREFUSED db:5432'));

  const response = await GET();
  const body = await response.text();

  expect(response.status).toBe(503);
  expect(JSON.parse(body)).toMatchObject({ data: null, error: { code: 'INTERNAL_ERROR' } });
  expect(body).not.toContain('ECONNREFUSED');
});
