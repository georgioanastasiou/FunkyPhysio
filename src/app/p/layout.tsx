import type { Metadata } from 'next';
import '@/components/exercises/theme.css';

// Deliberately generic: link previews must not show a client name or program title.
export const metadata: Metadata = {
  title: { absolute: 'Funky Physio' },
  description: 'Funky Physio',
  openGraph: { title: 'Funky Physio', description: 'Funky Physio' },
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return <div className="fp-ex">{children}</div>;
}
