import { z } from 'zod';

import { registerAccount } from '@/lib/auth';
import { json, readJson, respond } from '@/lib/http';

const schema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  // The upper limit only stops someone from making the server hash megabytes.
  password: z.string().min(8).max(128),
  name: z.string().trim().max(120).optional(),
});

export async function POST(request: Request): Promise<Response> {
  return respond(request, async () =>
    json(await registerAccount(await readJson(request, schema)), 201),
  );
}
