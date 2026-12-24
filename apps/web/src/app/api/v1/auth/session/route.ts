import { auth } from '@/lib/auth';
import { json, respond } from '@/lib/http';

export async function GET(request: Request): Promise<Response> {
  return respond(request, async () => json(await auth()));
}
