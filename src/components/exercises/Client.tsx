'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { formatDate, type ClientView } from './types';
import { t } from './strings';
import { Thumb, btn, card } from './ui';
import Video from './Video';

/** Positions ticked today, kept in this browser only. Resets each day. */
function useDone(token: string) {
  const [done, setDone] = useState<number[]>([]);
  const key = `fp-done:${token}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(key) ?? 'null');
      setDone(saved?.date === new Date().toDateString() ? saved.positions : []);
    } catch {
      setDone([]);
    }
  }, [key]);

  const setPosition = useCallback(
    (position: number, value: boolean) => {
      setDone((current) => {
        const next = value ? [...new Set([...current, position])] : current.filter((p) => p !== position);
        try {
          window.localStorage.setItem(key, JSON.stringify({ date: new Date().toDateString(), positions: next }));
        } catch {
          // Ticks still work for this visit.
        }
        return next;
      });
    },
    [key],
  );

  return [done, setPosition] as const;
}

export function Inactive() {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-sm flex-col justify-center gap-4 px-4 text-center">
      <p className="text-lg font-bold">{t.brand}</p>
      <div className={`${card} space-y-2 !p-6`}>
        <h1 className="text-xl font-bold">{t.client.inactiveTitle}</h1>
        <p>{t.client.inactiveBody}</p>
      </div>
    </main>
  );
}

export function ClientProgram({ token, program }: { token: string; program: ClientView }) {
  const [done, setPosition] = useDone(token);
  const next = program.items.find((e) => !done.includes(e.position));

  return (
    <>
      <header className="on-dark bg-[var(--aubergine)] text-[var(--lime)]">
        <div className="mx-auto max-w-xl space-y-1 px-4 py-6">
          <p className="font-bold">{t.brand}</p>
          <p className="pt-2 text-[var(--aubergine-pale)]">{t.client.greeting(program.clientFirstName)}</p>
          <h1 className="text-2xl font-bold">{program.title}</h1>
          <p className="text-sm text-[var(--aubergine-pale)]">{t.client.sent(formatDate(program.createdAt))}</p>
        </div>
      </header>
      <main className="mx-auto max-w-xl space-y-3 px-4 pb-28 pt-4">
        {program.note && (
          <section className="rounded-2xl bg-[var(--aubergine-tint)] p-4">
            <p className="text-sm font-semibold">{t.client.noteFrom}</p>
            <p className="whitespace-pre-line">{program.note}</p>
          </section>
        )}
        <ol className="space-y-2">
          {program.items.map(({ name, dose, position }) => (
            <li key={position} className={`${card} flex items-center gap-2 !p-3`}>
              <Link href={`/p/${token}/${position}`} className="flex min-w-0 flex-1 items-center gap-3">
                <Thumb />
                <span className="min-w-0">
                  <span className="block font-semibold">{name}</span>
                  <span className="block text-sm text-[var(--aubergine-muted)]">{dose}</span>
                </span>
              </Link>
              <label className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
                <input
                  type="checkbox"
                  className="h-6 w-6 accent-[var(--aubergine)]"
                  checked={done.includes(position)}
                  onChange={(e) => setPosition(position, e.target.checked)}
                  aria-label={t.client.markDone(name)}
                />
              </label>
            </li>
          ))}
        </ol>
      </main>
      <div className="fixed inset-x-0 bottom-0 bg-[var(--lime)] pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-xl px-4 py-3">
          {next ? (
            <Link href={`/p/${token}/${next.position}`} className={`${btn.primary} w-full`}>
              {t.client.start}
            </Link>
          ) : (
            <p className={`${btn.primary} w-full`}>
              <Check className="h-5 w-5" aria-hidden />
              {t.client.allDone}
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export function ExercisePlayer({ token, program, position }: { token: string; program: ClientView; position: number }) {
  const [done, setPosition] = useDone(token);
  const entry = program.items[position - 1];
  const total = program.items.length;
  const isDone = done.includes(entry.position);

  return (
    <main className="mx-auto max-w-xl pb-10">
      <div className="flex items-center justify-between px-2 py-2">
        <Link href={`/p/${token}`} className={btn.icon} aria-label={t.client.back}>
          <ArrowLeft className="h-6 w-6" aria-hidden />
        </Link>
        <span className="pr-2 font-semibold">{t.client.position(entry.position, total)}</span>
      </div>
      {entry.videoUrl ? (
        <div className="aspect-[4/5] max-h-[60dvh] w-full overflow-hidden bg-black sm:rounded-2xl">
          <Video key={entry.videoUrl} url={entry.videoUrl} title={entry.name} />
        </div>
      ) : (
        <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-[var(--aubergine)] text-[var(--aubergine-pale)] sm:rounded-2xl">
          <Play className="h-10 w-10" aria-hidden />
          <p>{t.client.noVideo}</p>
        </div>
      )}
      <div className="space-y-3 px-4 pt-4">
        <h1 className="text-2xl font-bold">{entry.name}</h1>
        <p className="font-semibold">{entry.dose}</p>
        {entry.cues.length > 0 && (
          <ul className={`${card} list-disc space-y-1 !pl-8`}>
            {entry.cues.map((cue) => (
              <li key={cue}>{cue}</li>
            ))}
          </ul>
        )}
        <button
          type="button"
          aria-pressed={isDone}
          className={`${isDone ? btn.secondary : btn.primary} w-full`}
          onClick={() => setPosition(entry.position, !isDone)}
        >
          {isDone && <Check className="h-5 w-5" aria-hidden />}
          {isDone ? t.client.isDone : t.client.done}
        </button>
        <Link
          href={entry.position < total ? `/p/${token}/${entry.position + 1}` : `/p/${token}`}
          className={`${btn.secondary} w-full`}
        >
          {entry.position < total ? t.client.next : t.client.finish}
        </Link>
      </div>
    </main>
  );
}
