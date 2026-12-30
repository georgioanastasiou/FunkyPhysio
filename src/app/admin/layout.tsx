import type { Metadata } from 'next';
import '@/components/exercises/theme.css';

// Run next to the database, in the EU.
export const preferredRegion = 'fra1';

export const metadata: Metadata = {
  title: { absolute: 'Admin · Funky Physio' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="fp-ex">{children}</div>;
}
