import { EmptyState } from '@/components/EmptyState';
import { PageShell } from '@/components/PageShell';

export default function HomePage() {
  return (
    <PageShell>
      <h1 className="mb-lg text-display">C-FIT</h1>
      <EmptyState message="Belum ada CV. Halaman untuk mengunggah CV sedang disiapkan." />
    </PageShell>
  );
}
