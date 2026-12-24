import { EmptyState } from '@/components/EmptyState';
import { PageShell } from '@/components/PageShell';

export default function AdminPage() {
  return (
    <PageShell>
      <h1 className="mb-lg text-headline">Admin</h1>
      <EmptyState message="Belum ada data katalog. Pengelolaan katalog lowongan sedang disiapkan." />
    </PageShell>
  );
}
