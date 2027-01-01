'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { previewVideo, saveExercise, setArchived } from '@/server/exercises/actions';
import { BODY_PARTS, type BodyPart, type Exercise } from './types';
import { t } from './strings';
import { AdminHeader, btn, card, h1, input, label } from './ui';
import Video from './Video';
import VideoUpload from './VideoUpload';

export default function ExerciseForm({ exercise }: { exercise?: Exercise }) {
  const router = useRouter();
  const [name, setName] = useState(exercise?.name ?? '');
  const [bodyPart, setBodyPart] = useState<BodyPart>(exercise?.bodyPart ?? 'neck');
  const [tags, setTags] = useState(exercise?.tags.join(', ') ?? '');
  const [dose, setDose] = useState(exercise?.defaultDose ?? '');
  const [cues, setCues] = useState(exercise?.cues.join('\n') ?? '');
  const [videoId, setVideoId] = useState(exercise?.bunnyVideoId ?? '');
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const doseInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let current = true;
    setPreview(null);
    if (!videoId) return;
    const timer = setTimeout(async () => {
      const url = await previewVideo(videoId);
      if (current) setPreview(url);
    }, 500);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [videoId]);

  const clean = (value: string, separator: string) =>
    value
      .split(separator)
      .map((v) => v.trim())
      .filter(Boolean);

  // Phone keyboards have no × key. It goes at the cursor while typing, otherwise at the end.
  function insertTimes() {
    const el = doseInput.current!;
    const end = el.value.length;
    const typing = document.activeElement === el;
    el.setRangeText('×', typing ? (el.selectionStart ?? end) : end, typing ? (el.selectionEnd ?? end) : end, 'end');
    setDose(el.value);
    el.focus();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (uploading) return;
    setBusy(true);
    setError('');
    try {
      const result = await saveExercise(
        {
          name,
          bodyPart,
          tags: clean(tags, ','),
          defaultDose: dose,
          cues: clean(cues, '\n'),
          bunnyVideoId: videoId || null,
        },
        exercise?.id,
      );
      if (result?.error) return setError(result.error);
      router.push('/admin');
    } finally {
      setBusy(false);
    }
  }

  async function archive(archived: boolean) {
    await setArchived(exercise!.id, archived);
    router.push('/admin');
  }

  return (
    <>
      <AdminHeader current="library" />
      <main className="mx-auto max-w-3xl space-y-4 px-4 pb-16 pt-4">
        <Link href="/admin" className="inline-flex min-h-[44px] items-center gap-2 font-semibold">
          <ArrowLeft className="h-5 w-5" aria-hidden />
          {t.basket.back}
        </Link>
        <h1 className={h1}>{exercise ? t.form.editTitle : t.form.newTitle}</h1>
        <form onSubmit={save} className={`${card} space-y-3`}>
          <label className="block">
            <span className={label}>{t.form.name}</span>
            <input required className={input} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block">
            <span className={label}>{t.form.bodyPart}</span>
            <select className={input} value={bodyPart} onChange={(e) => setBodyPart(e.target.value as BodyPart)}>
              {BODY_PARTS.map((p) => (
                <option key={p} value={p}>
                  {t.bodyParts[p]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={label}>{t.form.tags}</span>
            <input className={input} value={tags} onChange={(e) => setTags(e.target.value)} />
          </label>
          <div>
            <label htmlFor="dose" className={label}>
              {t.form.dose}
            </label>
            <div className="flex gap-2">
              <input
                id="dose"
                ref={doseInput}
                required
                className={input}
                placeholder={t.form.dosePlaceholder}
                value={dose}
                onChange={(e) => setDose(e.target.value)}
              />
              <button
                type="button"
                className={`${btn.secondary} shrink-0 text-xl`}
                aria-label={t.form.insertTimes}
                // Keeps the keyboard open and the cursor where it was.
                onMouseDown={(e) => e.preventDefault()}
                onClick={insertTimes}
              >
                ×
              </button>
            </div>
          </div>
          <label className="block">
            <span className={label}>{t.form.cues}</span>
            <textarea className={input} rows={4} value={cues} onChange={(e) => setCues(e.target.value)} />
          </label>
          <VideoUpload title={name} onUploaded={setVideoId} onBusyChange={setUploading} />
          {preview ? (
            <div className="aspect-video overflow-hidden rounded-[14px]">
              <Video url={preview} title={name || t.form.video} />
            </div>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-[14px] bg-[var(--aubergine-tint)] p-4 text-center text-sm">
              {videoId ? t.form.videoUnavailable : t.form.videoEmpty}
            </div>
          )}
          {videoId && !uploading && (
            <button type="button" className={`${btn.secondary} w-full`} onClick={() => setVideoId('')}>
              {t.form.removeVideo}
            </button>
          )}
          <p role="alert" className="font-semibold">
            {error}
          </p>
          <button type="submit" disabled={busy || uploading} className={`${btn.primary} w-full`}>
            {t.form.save}
          </button>
        </form>
        {exercise && (
          <button type="button" className={`${btn.secondary} w-full`} onClick={() => archive(!exercise.archived)}>
            {exercise.archived ? t.form.restore : t.form.archive}
          </button>
        )}
      </main>
    </>
  );
}
