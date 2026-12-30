import Basket from '@/components/exercises/Basket';
import { requireAdmin } from '@/server/exercises/auth';
import { listExercises } from '@/server/exercises/repo';

export default async function Page() {
  await requireAdmin();
  return <Basket exercises={await listExercises()} />;
}
