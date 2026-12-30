import type { ClientView } from '../../components/exercises/types';
import { findActiveProgram } from './repo';
import { signedEmbedUrl } from './video';

/** What a client link shows. A video URL is signed only for the exercise being played. */
export async function getClientView(token: string, playing?: number): Promise<ClientView | null> {
  const found = await findActiveProgram(token);
  if (!found) return null;
  const { program, items } = found;
  return {
    clientFirstName: program.clientFirstName,
    title: program.title,
    note: program.note ?? '',
    createdAt: program.createdAt.toISOString(),
    items: items.map((item) => ({
      position: item.position,
      name: item.name,
      dose: item.dose,
      cues: item.cues,
      videoUrl: item.position === playing ? signedEmbedUrl(item.bunnyVideoId) : null,
    })),
  };
}
