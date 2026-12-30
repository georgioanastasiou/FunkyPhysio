import { ClientProgram, Inactive } from '@/components/exercises/Client';
import { getClientView } from '@/server/exercises/client-view';

// Expiry and revocation are checked on every request.
export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const program = await getClientView(token);
  return program ? <ClientProgram token={token} program={program} /> : <Inactive />;
}
