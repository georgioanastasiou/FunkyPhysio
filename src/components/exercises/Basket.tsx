'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Copy, MessageCircle, X } from 'lucide-react';
import { createProgram, saveTemplate as saveTemplateAction } from '@/server/exercises/actions';
import type { Exercise, Item } from './types';
import { t } from './strings';
import { copyText, update, useBasket } from './basket-store';
import { AdminHeader, btn, card, h1, input, label } from './ui';

type Created = { link: string; message: string; signature: string };

const setBasket = (change: (items: Item[]) => Item[]) => update((s) => ({ ...s, basket: change(s.basket) }));

function move(items: Item[], index: number, by: -1 | 1) {
  const next = [...items];
  [next[index], next[index + by]] = [next[index + by], next[index]];
  setBasket(() => next);
}

export default function Basket({ exercises }: { exercises: Exercise[] }) {
  const state = useBasket();
  const [days, setDays] = useState(90);
  const [created, setCreated] = useState<Created | null>(null);
  const [templateName, setTemplateName] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  if (!state) return <AdminHeader current="library" />;

  const { draft } = state;
  const basket = state.basket.filter((i) => exercises.some((e) => e.id === i.exerciseId && !e.archived));
  const name = draft.clientFirstName.trim();
  // A link stays on screen only while it still matches what is in the basket.
  const signature = JSON.stringify([basket, draft, days]);
  const link = created?.signature === signature ? created : null;

  const setNote = (note: string) => update((s) => ({ ...s, draft: { ...s.draft, note } }));
  const setName = (clientFirstName: string) => update((s) => ({ ...s, draft: { ...s.draft, clientFirstName } }));
  const setTitle = (title: string) => update((s) => ({ ...s, draft: { ...s.draft, title } }));

  async function createLink() {
    setBusy(true);
    setStatus('');
    try {
      const result = await createProgram({
        clientFirstName: name,
        title: draft.title.trim() || t.basket.defaultTitle,
        note: draft.note,
        days,
        items: basket,
      });
      if (!result) return;
      if ('error' in result) return setStatus(result.error);
      const url = `${window.location.origin}/p/${result.token}`;
      setCreated({ link: url, message: t.basket.defaultMessage(name, url), signature });
    } finally {
      setBusy(false);
    }
  }

  async function saveTemplate(e: React.FormEvent) {
    e.preventDefault();
    const title = templateName?.trim();
    if (!title) return;
    await saveTemplateAction(title, basket);
    setTemplateName(null);
    setStatus(t.basket.templateSaved);
  }

  return (
    <>
      <AdminHeader current="library" />
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-16 pt-4">
        <Link href="/admin" className="inline-flex min-h-[44px] items-center gap-2 font-semibold">
          <ArrowLeft className="h-5 w-5" aria-hidden />
          {t.basket.back}
        </Link>
        <h1 className={h1}>{t.basket.title}</h1>

        {!basket.length ? (
          <p className={card}>{t.basket.empty}</p>
        ) : (
          <>
            <ol className="space-y-2">
              {basket.map((item, index) => {
                const exercise = exercises.find((e) => e.id === item.exerciseId);
                if (!exercise) return null;
                return (
                  <li key={item.exerciseId} className={card}>
                    <div className="flex items-start gap-1">
                      <span className="min-w-0 flex-1 pt-2 font-semibold">
                        {index + 1}. {exercise.name}
                      </span>
                      <button
                        type="button"
                        className={btn.icon}
                        disabled={index === 0}
                        onClick={() => move(basket, index, -1)}
                        aria-label={t.basket.moveUp(exercise.name)}
                      >
                        <ArrowUp className="h-5 w-5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        className={btn.icon}
                        disabled={index === basket.length - 1}
                        onClick={() => move(basket, index, 1)}
                        aria-label={t.basket.moveDown(exercise.name)}
                      >
                        <ArrowDown className="h-5 w-5" aria-hidden />
                      </button>
                      <button
                        type="button"
                        className={btn.icon}
                        onClick={() => setBasket((items) => items.filter((i) => i.exerciseId !== item.exerciseId))}
                        aria-label={t.basket.remove(exercise.name)}
                      >
                        <X className="h-5 w-5" aria-hidden />
                      </button>
                    </div>
                    <label className="mt-2 block">
                      <span className={label}>{t.basket.dose}</span>
                      <input
                        className={input}
                        value={item.dose}
                        onChange={(e) =>
                          setBasket((items) =>
                            items.map((i) =>
                              i.exerciseId === item.exerciseId ? { ...i, dose: e.target.value } : i,
                            ),
                          )
                        }
                      />
                    </label>
                  </li>
                );
              })}
            </ol>

            <div className={`${card} space-y-3`}>
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  <span className={label}>{t.library.clientName}</span>
                  <input
                    className={input}
                    autoComplete="off"
                    value={draft.clientFirstName}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label>
                  <span className={label}>{t.library.programTitle}</span>
                  <input
                    className={input}
                    placeholder={t.library.programTitlePlaceholder}
                    value={draft.title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </label>
              </div>
              <label className="block">
                <span className={label}>{t.basket.note}</span>
                <textarea
                  className={input}
                  rows={3}
                  placeholder={t.basket.notePlaceholder}
                  value={draft.note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <label className="block">
                <span className={label}>{t.basket.expires}</span>
                <select className={input} value={days} onChange={(e) => setDays(Number(e.target.value))}>
                  {[30, 90, 180].map((n) => (
                    <option key={n} value={n}>
                      {t.basket.days(n)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {templateName === null ? (
              <button type="button" className={`${btn.secondary} w-full`} onClick={() => setTemplateName('')}>
                {t.basket.saveTemplate}
              </button>
            ) : (
              <form onSubmit={saveTemplate} className={`${card} space-y-3`}>
                <label className="block">
                  <span className={label}>{t.basket.templateName}</span>
                  <input
                    autoFocus
                    className={input}
                    value={templateName}
                    onChange={(e) => setTemplateName(e.target.value)}
                  />
                </label>
                <div className="flex gap-2">
                  <button type="submit" className={btn.primary} disabled={!templateName.trim()}>
                    {t.basket.save}
                  </button>
                  <button type="button" className={btn.secondary} onClick={() => setTemplateName(null)}>
                    {t.basket.cancel}
                  </button>
                </div>
              </form>
            )}

            {!link ? (
              <div>
                <button type="button" className={`${btn.primary} w-full`} disabled={!name || busy} onClick={createLink}>
                  {t.basket.createLink}
                </button>
                {!name && <p className="mt-2 text-sm text-[var(--aubergine-muted)]">{t.basket.needName}</p>}
              </div>
            ) : (
              <section className={`${card} space-y-3`}>
                <h2 className="!text-lg font-bold">{t.basket.linkTitle}</h2>
                <a
                  href={link.link}
                  target="_blank"
                  rel="noreferrer"
                  className="block break-all rounded-[14px] bg-[var(--aubergine-tint)] p-3 underline"
                >
                  {link.link}
                </a>
                <p className="text-sm text-[var(--aubergine-muted)]">
                  {t.basket.linkHelp}
                </p>
                <label className="block">
                  <span className={label}>{t.basket.message}</span>
                  <textarea
                    className={input}
                    rows={4}
                    value={link.message}
                    onChange={(e) => setCreated({ ...link, message: e.target.value })}
                  />
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <a
                    className={btn.primary}
                    href={`https://wa.me/?text=${encodeURIComponent(link.message)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden />
                    {t.basket.whatsapp}
                  </a>
                  <button
                    type="button"
                    className={btn.secondary}
                    onClick={async () =>
                      setStatus((await copyText(link.link)) ? t.basket.copied : t.basket.copyFailed)
                    }
                  >
                    <Copy className="h-5 w-5" aria-hidden />
                    {t.basket.copy}
                  </button>
                </div>
                <button
                  type="button"
                  className={`${btn.secondary} w-full`}
                  onClick={() => {
                    update((s) => ({ ...s, basket: [], draft: { clientFirstName: '', title: '', note: '' } }));
                    setCreated(null);
                    setStatus('');
                  }}
                >
                  {t.basket.startNew}
                </button>
              </section>
            )}
          </>
        )}
        <p role="status" className="font-semibold">
          {status}
        </p>
      </main>
    </>
  );
}
