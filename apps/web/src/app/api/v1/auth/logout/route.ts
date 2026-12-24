import { logout } from '@/lib/auth';
import { respond } from '@/lib/http';

export async function POST(request: Request): Promise<Response> {
  return respond(request, async () => {
    await logout();
    return new Response(null, { status: 204 });
  });
}
