import Library from '@/components/exercises/Library';
import { requireAdmin } from '@/server/exercises/auth';
import { listExercises, listTemplates } from '@/server/exercises/repo';

export default async function Page() {
  await requireAdmin();
  const [exercises, templates] = await Promise.all([listExercises(), listTemplates()]);
  return <Library exercises={exercises} templates={templates} />;
}
