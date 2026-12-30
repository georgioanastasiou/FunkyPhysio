export const BODY_PARTS = ['neck', 'shoulder', 'elbow', 'wrist', 'back', 'hip', 'knee', 'ankle'] as const;
export type BodyPart = (typeof BODY_PARTS)[number];

export type Exercise = {
  id: string;
  name: string;
  bodyPart: BodyPart;
  tags: string[];
  defaultDose: string;
  cues: string[];
  bunnyVideoId: string | null;
  archived: boolean;
};

export type Item = { exerciseId: string; dose: string };
export type Template = { id: string; name: string; items: Item[] };

export type SentProgram = {
  id: string;
  token: string;
  clientFirstName: string;
  title: string;
  note: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
  items: Item[];
};

/** Everything a client link is allowed to see. No exercise ids, nothing from the wider library. */
export type ClientView = {
  clientFirstName: string;
  title: string;
  note: string;
  createdAt: string;
  items: { position: number; name: string; dose: string; cues: string[]; videoUrl: string | null }[];
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Madrid' });
