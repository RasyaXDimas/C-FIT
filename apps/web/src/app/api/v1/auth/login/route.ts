import { z } from 'zod';

import { login } from '@/lib/auth';
import { json, readJson, respond } from '@/lib/http';

const schema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request): Promise<Response> {
  return respond(request, async () => json(await login(await readJson(request, schema))));
}
