import { env } from '@/env';

export const SESSION_DAYS = 30;

type SessionCookie = {
  name: string;
  options: { httpOnly: true; sameSite: 'lax'; path: '/'; secure: boolean };
};

/** One definition for the three places that must agree: Auth.js, our login endpoint, the proxy. */
export function sessionCookie(): SessionCookie {
  // Browsers refuse a `Secure` cookie on plain http, which is what local development uses.
  const secure = env.AUTH_URL.startsWith('https:');
  return {
    name: `${secure ? '__Secure-' : ''}authjs.session-token`,
    options: { httpOnly: true, sameSite: 'lax', path: '/', secure },
  };
}
