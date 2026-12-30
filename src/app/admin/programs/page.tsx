import Programs from '@/components/exercises/Programs';
import { requireAdmin } from '@/server/exercises/auth';
import { listPrograms } from '@/server/exercises/repo';

export default async function Page() {
  await requireAdmin();
  const now = Date.now();
  const programs = (await listPrograms()).map((p) => ({
    ...p,
    active: !p.revokedAt && new Date(p.expiresAt).getTime() > now,
  }));
  return <Programs programs={programs} />;
}
