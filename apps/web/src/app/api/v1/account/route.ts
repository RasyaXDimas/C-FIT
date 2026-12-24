import { deleteAccount } from '@/lib/auth';
import { respond } from '@/lib/http';

export async function DELETE(request: Request): Promise<Response> {
  return respond(request, async () => {
    await deleteAccount();
    return new Response(null, { status: 204 });
  });
}
