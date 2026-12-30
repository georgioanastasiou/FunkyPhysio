import { redirect } from 'next/navigation';
import { ExercisePlayer, Inactive } from '@/components/exercises/Client';
import { getClientView } from '@/server/exercises/client-view';

export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ token: string; position: string }> }) {
  const { token, position } = await params;
  const playing = /^[1-9][0-9]?$/.test(position) ? Number(position) : 0;
  const program = await getClientView(token, playing);
  if (!program) return <Inactive />;
  if (!program.items[playing - 1]) redirect(`/p/${token}`);
  return <ExercisePlayer token={token} program={program} position={playing} />;
}
