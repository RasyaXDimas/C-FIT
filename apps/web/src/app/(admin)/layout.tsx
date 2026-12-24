import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { AppHeader } from '@/components/AppHeader';
import { auth, requireAdmin } from '@/lib/auth';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!(await auth())) redirect('/login');
  if (!(await requireAdmin())) notFound();
  return (
    <>
      <AppHeader isAdmin />
      {children}
    </>
  );
}
