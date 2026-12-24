import { randomBytes } from 'node:crypto';

import { PrismaAdapter } from '@auth/prisma-adapter';
import { hash, verify } from '@node-rs/argon2';
import { cookies } from 'next/headers';
import NextAuth from 'next-auth';

import { env } from '@/env';
import { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib/db';
import { ApiError } from '@/lib/http';
import { logger } from '@/lib/logger';
import { SESSION_DAYS, sessionCookie } from '@/lib/session-cookie';

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: 'user' | 'admin';
};
export type AppSession = { user: SessionUser; expires: string };

declare module 'next-auth' {
  interface User {
    role?: string;
  }
  interface Session {
    user: SessionUser;
  }
}

type UserRow = { id: string; email: string; name?: string | null; role?: string };

/** Named fields only: the row also holds the password hash. */
function toSession(user: UserRow, expires: Date): AppSession {
  const { id, email, name = null, role } = user;
  return {
    user: { id, email, name, role: role === 'admin' ? 'admin' : 'user' },
    expires: expires.toISOString(),
  };
}

// Auth.js reads sessions; our own endpoints below create them. It refuses a credentials provider
// together with database sessions, and that provider would be the only one, so there is none.
// The function form delays reading `env`, which is empty while the image is being built.
export const { auth } = NextAuth(() => ({
  adapter: PrismaAdapter(prisma),
  providers: [],
  session: { strategy: 'database', maxAge: SESSION_DAYS * 24 * 60 * 60 },
  cookies: { sessionToken: sessionCookie() },
  secret: env.AUTH_SECRET,
  trustHost: env.AUTH_TRUST_HOST,
  callbacks: {
    session: ({ session, user }) => toSession(user, new Date(session.expires)),
  },
  logger: {
    error: (err) => {
      // Auth.js wraps the real failure, such as an unreachable database, in `cause.err`.
      const inner = err.cause instanceof Object && 'err' in err.cause ? err.cause.err : undefined;
      logger.error({ event: 'auth_error', err: inner ?? err });
    },
    warn: (code) => logger.warn({ event: 'auth_warning', code }),
    debug: () => undefined,
  },
}));

export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session) throw new ApiError(401, 'AUTH_REQUIRED', 'Silakan masuk kembali.');
  return session.user;
}

/** Null for everyone who is not an admin. Callers answer 404, so the area stays unannounced. */
export async function requireAdmin(): Promise<AppSession | null> {
  const session = await auth();
  return session?.user.role === 'admin' ? session : null;
}

const ARGON2 = { memoryCost: 19456, timeCost: 2, parallelism: 1 };
// Random bytes in the shape of a real hash. Verifying against it makes an unknown email take as
// long as a wrong password, so timing does not reveal which addresses have an account.
const DUMMY_HASH =
  '$argon2id$v=19$m=19456,t=2,p=1$oaD3wEHMc1CHBNap2Jqktg$C0IvPWz+Sg6TgW6jBVQMdWT2e5tbke9UKLIFV9ktJm8';

const roleFor = (email: string): 'admin' | undefined =>
  env.ADMIN_EMAILS.includes(email) ? 'admin' : undefined;

function newSession(): { sessionToken: string; expires: Date } {
  return {
    sessionToken: randomBytes(32).toString('base64url'),
    expires: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
  };
}

async function setSessionCookie(token: string, expires: Date): Promise<void> {
  const { name, options } = sessionCookie();
  (await cookies()).set(name, token, { ...options, expires });
}

/** `email` must already be lowercase. */
export async function registerAccount(input: {
  email: string;
  password: string;
  name?: string;
}): Promise<AppSession> {
  const { email, password, name } = input;
  const session = newSession();
  const passwordHash = await hash(password, ARGON2);
  const user = await prisma.user
    .create({
      data: { email, name, passwordHash, role: roleFor(email), sessions: { create: session } },
    })
    .catch((err: unknown) => {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        const message = 'Email ini sudah terdaftar. Masuk atau pakai email lain.';
        throw new ApiError(409, 'AUTH_EMAIL_TAKEN', message);
      }
      throw err;
    });
  await setSessionCookie(session.sessionToken, session.expires);
  return toSession(user, session.expires);
}

/** `email` must already be lowercase. */
export async function login(input: { email: string; password: string }): Promise<AppSession> {
  const { email, password } = input;
  const found = await prisma.user.findUnique({ where: { email } });
  const matches = await verify(found?.passwordHash ?? DUMMY_HASH, password);
  if (!found || !matches) {
    throw new ApiError(401, 'AUTH_INVALID_CREDENTIALS', 'Email atau password salah.');
  }
  const session = newSession();
  // An address added to ADMIN_EMAILS later is promoted here. Removing it never demotes.
  const user = await prisma.user.update({
    where: { id: found.id },
    data: { role: roleFor(email), sessions: { create: session } },
  });
  await setSessionCookie(session.sessionToken, session.expires);
  return toSession(user, session.expires);
}

export async function logout(): Promise<void> {
  const { id } = await requireUser();
  const jar = await cookies();
  const { name, options } = sessionCookie();
  await prisma.session.deleteMany({
    where: { sessionToken: jar.get(name)?.value ?? '', userId: id },
  });
  jar.set(name, '', { ...options, maxAge: 0 });
}

/** Foreign keys cascade, so this removes everything the account owns. */
export async function deleteAccount(): Promise<void> {
  const { id } = await requireUser();
  await prisma.user.deleteMany({ where: { id } });
  const { name, options } = sessionCookie();
  (await cookies()).set(name, '', { ...options, maxAge: 0 });
}
