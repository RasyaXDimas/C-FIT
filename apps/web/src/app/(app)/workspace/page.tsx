import { EmptyState } from '@/components/EmptyState';
import { PageShell } from '@/components/PageShell';

export default function WorkspacePage() {
  return (
    <PageShell>
      <h1 className="mb-lg text-headline">Workspace</h1>
      <EmptyState message="Belum ada CV. Halaman untuk mengunggah CV sedang disiapkan." />
    </PageShell>
  );
}
