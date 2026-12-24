export async function register(): Promise<void> {
  // Validates the environment at boot. If it throws, Next.js logs the message and exits,
  // so a missing variable never waits for the first request to show up.
  if (process.env.NEXT_RUNTIME === 'nodejs') await import('@/env');
}
