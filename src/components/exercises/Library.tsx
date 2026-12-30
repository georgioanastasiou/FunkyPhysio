'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import { BODY_PARTS, type BodyPart, type Exercise, type Template } from './types';
import { t } from './strings';
import { update, useBasket } from './basket-store';
import { AdminHeader, Thumb, btn, card, h1, input, label } from './ui';

type Filter = 'all' | 'saved' | BodyPart;

const checkbox = 'h-6 w-6 shrink-0 accent-[var(--aubergine)]';

function toggle(exercise: Exercise) {
  update((s) => ({
    ...s,
    basket: s.basket.some((i) => i.exerciseId === exercise.id)
      ? s.basket.filter((i) => i.exerciseId !== exercise.id)
      : [...s.basket, { exerciseId: exercise.id, dose: exercise.defaultDose }],
  }));
}

function toggleTemplate(template: Template, ticked: boolean) {
  update((s) => {
    const ids = template.items.map((i) => i.exerciseId);
    if (!ticked) return { ...s, basket: s.basket.filter((i) => !ids.includes(i.exerciseId)) };
    const added = template.items.filter((i) => !s.basket.some((b) => b.exerciseId === i.exerciseId));
    return { ...s, basket: [...s.basket, ...added] };
  });
}

export default function Library({ exercises, templates: all }: { exercises: Exercise[]; templates: Template[] }) {
  const state = useBasket();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [showArchived, setShowArchived] = useState(false);

  if (!state) return <AdminHeader current="library" />;

  const q = query.trim().toLowerCase();
  const matches = exercises.filter(
    (e) =>
      (showArchived || !e.archived) &&
      (filter === 'all' || e.bodyPart === filter) &&
      (!q || [e.name, t.bodyParts[e.bodyPart], ...e.tags].some((v) => v.toLowerCase().includes(q))),
  );
  const usable = new Set(exercises.filter((e) => !e.archived).map((e) => e.id));
  // Templates and the stored basket may still name exercises that have since been archived.
  const templates = all
    .map((tpl) => ({ ...tpl, items: tpl.items.filter((i) => usable.has(i.exerciseId)) }))
    .filter((tpl) => tpl.items.length && tpl.name.toLowerCase().includes(q));
  const count = state.basket.filter((i) => usable.has(i.exerciseId)).length;

  const setDraft = (key: 'clientFirstName' | 'title', value: string) =>
    update((s) => ({ ...s, draft: { ...s.draft, [key]: value } }));

  const filters: [Filter, string][] = [
    ['all', t.library.all],
    ...BODY_PARTS.map((p): [Filter, string] => [p, t.bodyParts[p]]),
    ['saved', t.library.saved],
  ];

  return (
    <>
      <AdminHeader current="library" />
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-32 pt-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className={h1}>{t.library.title}</h1>
          <Link href="/admin/exercises/new" className={`${btn.secondary} shrink-0 whitespace-nowrap`}>
            <Plus className="h-5 w-5" aria-hidden />
            {t.library.add}
          </Link>
        </div>

        <div className={`${card} grid gap-3 sm:grid-cols-2`}>
          <label>
            <span className={label}>{t.library.clientName}</span>
            <input
              className={input}
              autoComplete="off"
              value={state.draft.clientFirstName}
              onChange={(e) => setDraft('clientFirstName', e.target.value)}
            />
          </label>
          <label>
            <span className={label}>{t.library.programTitle}</span>
            <input
              className={input}
              placeholder={t.library.programTitlePlaceholder}
              value={state.draft.title}
              onChange={(e) => setDraft('title', e.target.value)}
            />
          </label>
        </div>

        <label className="relative block">
          <span className="sr-only">{t.library.search}</span>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" />
          <input
            type="search"
            className={`${input} pl-12`}
            placeholder={t.library.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {filters.map(([key, name]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`${filter === key ? btn.primary : btn.secondary} shrink-0`}
            >
              {name}
            </button>
          ))}
        </div>

        {filter === 'saved' ? (
          <ul className="space-y-2">
            {templates.map((tpl) => {
              const ticked = tpl.items.every((i) => state.basket.some((b) => b.exerciseId === i.exerciseId));
              return (
                <li key={tpl.id}>
                  <label className={`${card} flex min-h-[72px] cursor-pointer items-center gap-3`}>
                    <span className="flex-1">
                      <span className="block font-semibold">{tpl.name}</span>
                      <span className="block text-sm text-[var(--aubergine-muted)]">
                        {t.library.exercises(tpl.items.length)}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      className={checkbox}
                      checked={ticked}
                      onChange={(e) => toggleTemplate(tpl, e.target.checked)}
                    />
                  </label>
                </li>
              );
            })}
            {!templates.length && <li className={card}>{t.library.noTemplates}</li>}
          </ul>
        ) : (
          <ul className="space-y-2">
            {matches.map((e) => (
              <li key={e.id} className={`${card} flex items-center gap-2 !p-3`}>
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <Thumb />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{e.name}</span>
                    <span className="block text-sm text-[var(--aubergine-muted)]">
                      {e.defaultDose}
                      {e.archived && ` · ${t.library.archived}`}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    className={checkbox}
                    disabled={e.archived}
                    checked={state.basket.some((i) => i.exerciseId === e.id)}
                    onChange={() => toggle(e)}
                  />
                </label>
                <Link href={`/admin/exercises/${e.id}`} className={btn.icon} aria-label={t.library.edit(e.name)}>
                  <Pencil className="h-5 w-5" aria-hidden />
                </Link>
              </li>
            ))}
            {!matches.length && <li className={card}>{t.library.empty}</li>}
          </ul>
        )}

        {filter !== 'saved' && (
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              className={checkbox}
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            {t.library.showArchived}
          </label>
        )}
      </main>

      <div className="on-dark fixed inset-x-0 bottom-0 bg-[var(--aubergine)] pb-[env(safe-area-inset-bottom)] text-[var(--lime)]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <span className="text-lg font-bold" aria-live="polite">
            {t.library.basket(count)}
          </span>
          {count ? (
            <Link href="/admin/basket" className={btn.onDark}>
              {t.library.review}
            </Link>
          ) : (
            <button type="button" className={btn.onDark} disabled>
              {t.library.review}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
