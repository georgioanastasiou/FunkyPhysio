'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { revokeProgram } from '@/server/exercises/actions';
import { formatDate, type SentProgram } from './types';
import { t } from './strings';
import { copyText, update, useBasket } from './basket-store';
import { AdminHeader, btn, card, h1 } from './ui';

export default function Programs({ programs }: { programs: (SentProgram & { active: boolean })[] }) {
  const state = useBasket();
  const router = useRouter();
  const [status, setStatus] = useState('');

  async function revoke(program: SentProgram) {
    if (!window.confirm(t.programs.confirmRevoke(program.clientFirstName))) return;
    await revokeProgram(program.id);
  }

  function duplicate(program: SentProgram) {
    if (state?.basket.length && !window.confirm(t.programs.confirmReplace)) return;
    update(() => ({
      basket: program.items.map((i) => ({ ...i })),
      // The client name is left blank so a copy is never sent under the wrong name.
      draft: { clientFirstName: '', title: program.title, note: program.note },
    }));
    router.push('/admin/basket');
  }

  return (
    <>
      <AdminHeader current="programs" />
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-16 pt-4">
        <h1 className={h1}>{t.programs.title}</h1>
        <p role="status" className="font-semibold">
          {status}
        </p>
        {!programs.length && <p className={card}>{t.programs.empty}</p>}
        <ul className="space-y-3">
          {programs.map((p) => {
            const { active } = p;
            const badge = p.revokedAt ? t.programs.revoked : active ? t.programs.active : t.programs.expired;
            return (
              <li key={p.id} className={`${card} space-y-3`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {p.clientFirstName} · {p.title}
                    </p>
                    <p className="text-sm text-[var(--aubergine-muted)]">
                      {t.programs.sent(formatDate(p.createdAt))} · {t.programs.expires(formatDate(p.expiresAt))} ·{' '}
                      {t.library.exercises(p.items.length)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      active ? 'bg-[var(--aubergine)] text-[var(--lime)]' : 'bg-[var(--aubergine-tint)]'
                    }`}
                  >
                    {badge}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {active && (
                    <>
                      <a className={btn.secondary} href={`/p/${p.token}`} target="_blank" rel="noreferrer">
                        {t.programs.open}
                      </a>
                      <button
                        type="button"
                        className={btn.secondary}
                        onClick={async () => {
                          const ok = await copyText(`${window.location.origin}/p/${p.token}`);
                          setStatus(ok ? t.basket.copied : t.basket.copyFailed);
                        }}
                      >
                        {t.programs.copy}
                      </button>
                      <button type="button" className={btn.secondary} onClick={() => revoke(p)}>
                        {t.programs.revoke}
                      </button>
                    </>
                  )}
                  <button type="button" className={btn.secondary} onClick={() => duplicate(p)}>
                    {t.programs.duplicate}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
