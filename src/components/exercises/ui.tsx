import Link from 'next/link';
import { Play } from 'lucide-react';
import { logout } from '@/server/exercises/actions';
import { t } from './strings';

const button =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[14px] px-5 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-40';

export const btn = {
  primary: `${button} bg-[var(--aubergine)] text-[var(--lime)]`,
  secondary: `${button} border border-[var(--aubergine-line)] bg-white text-[var(--aubergine)]`,
  onDark: `${button} bg-[var(--lime)] text-[var(--aubergine)]`,
  icon: 'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-[var(--aubergine)] hover:bg-[var(--aubergine-tint)] disabled:opacity-30',
};

export const card = 'rounded-2xl bg-white p-4';
export const input =
  'min-h-[44px] w-full rounded-[14px] border border-[var(--aubergine-line)] bg-white px-4 py-2 text-base text-[var(--aubergine)] placeholder:text-[var(--aubergine-muted)]';
export const label = 'mb-1 block text-sm font-semibold';
export const h1 = 'text-2xl font-bold';

export function Thumb() {
  return (
    <span
      aria-hidden
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--aubergine-tint)]"
    >
      <Play className="h-5 w-5" />
    </span>
  );
}

export function AdminHeader({ current }: { current: 'library' | 'programs' | null }) {
  const link = (href: string, key: 'library' | 'programs') => (
    <Link
      href={href}
      aria-current={current === key ? 'page' : undefined}
      className={`inline-flex min-h-[44px] items-center rounded-[14px] px-4 font-semibold ${
        current === key ? 'bg-[var(--lime)] text-[var(--aubergine)]' : 'text-[var(--aubergine-pale)]'
      }`}
    >
      {t.nav[key]}
    </Link>
  );

  return (
    <header className="on-dark bg-[var(--aubergine)] text-[var(--lime)]">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="text-lg font-bold">{t.brand}</span>
        <nav className="flex gap-1">
          {link('/admin', 'library')}
          {link('/admin/programs', 'programs')}
          <form action={logout}>
            <button type="submit" className="min-h-[44px] rounded-[14px] px-3 text-sm text-[var(--aubergine-pale)] underline">
              {t.nav.signOut}
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
