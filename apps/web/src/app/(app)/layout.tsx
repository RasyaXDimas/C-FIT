import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { AppHeader } from '@/components/AppHeader';
import { auth } from '@/lib/auth';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session) redirect('/login');
  return (
    <>
      <AppHeader isAdmin={session.user.role === 'admin'} />
      {children}
    </>
  );
}
