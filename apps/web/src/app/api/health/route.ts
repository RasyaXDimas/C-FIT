import { prisma } from '@/lib/db';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ data: { status: 'ok' }, error: null });
  } catch (err) {
    logger.error({ event: 'health_check_failed', errorCode: 'INTERNAL_ERROR', err });
    return Response.json(
      {
        data: null,
        error: { code: 'INTERNAL_ERROR', message: 'Database belum siap. Coba lagi sebentar lagi.' },
      },
      { status: 503 },
    );
  }
}
