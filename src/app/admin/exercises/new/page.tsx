import ExerciseForm from '@/components/exercises/ExerciseForm';
import { requireAdmin } from '@/server/exercises/auth';

export default async function Page() {
  await requireAdmin();
  return <ExerciseForm />;
}
