import type { z } from 'zod';

import { logger } from '@/lib/logger';

/** Closed list from project-docs/04-architecture/system-design.md §6. */
export type ErrorCode =
  | 'AUTH_REQUIRED'
  | 'AUTH_INVALID_CREDENTIALS'
  | 'AUTH_EMAIL_TAKEN'
  | 'CV_FILE_INVALID'
  | 'CV_FILE_TOO_LARGE'
  | 'CV_DOCUMENT_ACTIVE'
  | 'CV_NOT_FOUND'
  | 'CV_PARSE_FAILED'
  | 'CV_LOCKED'
  | 'VERSION_NOT_FOUND'
  | 'VERSION_CONFLICT'
  | 'ROLE_ALREADY_CONFIRMED'
  | 'INTAKE_INVALID'
  | 'JOB_URL_INVALID'
  | 'JOB_SCRAPE_BLOCKED'
  | 'JOB_SCRAPE_NOT_FOUND'
  | 'MATCH_SCORING_UNAVAILABLE'
  | 'REVIEW_UNAVAILABLE'
  | 'JOB_SEARCH_UNAVAILABLE'
  | 'JOB_SEARCH_NOT_AVAILABLE_FOR_TECH_ONLY'
  | 'SCRAPE_RUN_IN_PROGRESS'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'PARSER_UNAVAILABLE'
  | 'SCRAPER_UNAVAILABLE'
  | 'UNAUTHORIZED'
  | 'INTERNAL_ERROR';

/** Throw it anywhere below `respond`. `message` is Indonesian and shown to the user as is. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
  }
}

export function json(data: unknown, status = 200): Response {
  return Response.json({ data, error: null }, { status });
}

/** Runs a Route Handler and turns every failure into the error envelope. */
export async function respond(
  request: Request,
  action: () => Promise<Response>,
): Promise<Response> {
  try {
    return await action();
  } catch (err) {
    if (err instanceof ApiError) {
      const { code, message, details } = err;
      return Response.json(
        { data: null, error: { code, message, details } },
        { status: err.status },
      );
    }
    const { pathname } = new URL(request.url);
    logger.error({ event: 'request_failed', method: request.method, path: pathname, err });
    return Response.json(
      {
        data: null,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Permintaan gagal diproses di server. Coba lagi sebentar lagi.',
        },
      },
      { status: 500 },
    );
  }
}

/** Reads and validates a JSON body. The error names the wrong fields, never their values. */
export async function readJson<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
): Promise<z.output<Schema>> {
  // Without this check another site could post a plain form as JSON and sign the visitor in to
  // an account it controls. A JSON content type forces a CORS preflight, which we never allow.
  const isJson = request.headers.get('content-type')?.toLowerCase().startsWith('application/json');
  const body: unknown = isJson ? await request.json().catch(() => undefined) : undefined;
  const result = schema.safeParse(body);
  if (result.success) return result.data;

  const fields = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))].filter(
    Boolean,
  );
  throw new ApiError(400, 'VALIDATION_ERROR', 'Periksa kembali isian Anda.', { fields });
}
