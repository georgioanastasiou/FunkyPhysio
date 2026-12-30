import ExerciseForm from '@/components/exercises/ExerciseForm';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/server/exercises/auth';
import { getExercise } from '@/server/exercises/repo';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const exercise = await getExercise((await params).id);
  if (!exercise) notFound();
  return <ExerciseForm key={exercise.id} exercise={exercise} />;
}
