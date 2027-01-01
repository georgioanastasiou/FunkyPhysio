'use client';

import { useEffect, useRef, useState } from 'react';
import { Upload as TusUpload } from 'tus-js-client';
import { startVideoUpload } from '@/server/exercises/actions';
import { t } from './strings';
import { btn } from './ui';

type Props = {
  title: string;
  onUploaded: (videoId: string) => void;
  onBusyChange: (busy: boolean) => void;
};

/** Sends the file from this device straight to Bunny. The server only signs the upload. */
export default function VideoUpload({ title, onUploaded, onBusyChange }: Props) {
  const [percent, setPercent] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const upload = useRef<TusUpload | null>(null);
  // Goes up on cancel and on leaving the page, so a late answer is ignored.
  const run = useRef(0);
  const busy = percent !== null;

  useEffect(
    () => () => {
      run.current++;
      void upload.current?.abort();
    },
    [],
  );

  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);

  function finish(text: string) {
    upload.current = null;
    setPercent(null);
    setMessage(text);
    onBusyChange(false);
  }

  async function start(file: File) {
    const current = ++run.current;
    setPercent(0);
    setMessage('');
    onBusyChange(true);
    const name = title.trim() || file.name;
    const signed = await startVideoUpload(name).catch(() => ({ error: t.form.uploadFailed }));
    if (current !== run.current) return;
    if ('error' in signed) return finish(signed.error);

    upload.current = new TusUpload(file, {
      endpoint: 'https://video.bunnycdn.com/tusupload',
      retryDelays: [0, 3000, 5000, 10000, 20000],
      storeFingerprintForResuming: false,
      headers: {
        AuthorizationSignature: signed.signature,
        AuthorizationExpire: String(signed.expires),
        LibraryId: signed.libraryId,
        VideoId: signed.videoId,
      },
      metadata: { filetype: file.type, title: name },
      onProgress: (sent, total) => setPercent(Math.floor((sent / total) * 100)),
      onError: () => finish(t.form.uploadFailed),
      onSuccess: () => {
        onUploaded(signed.videoId);
        finish(t.form.uploadDone);
      },
    });
    upload.current.start();
  }

  function cancel() {
    run.current++;
    void upload.current?.abort();
    finish('');
  }

  return (
    <div className="space-y-2">
      {busy ? (
        <>
          <progress className="h-3 w-full accent-[var(--aubergine)]" max={100} value={percent} />
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm">{t.form.uploading(percent)}</span>
            <button type="button" className={btn.secondary} onClick={cancel}>
              {t.form.uploadCancel}
            </button>
          </div>
        </>
      ) : (
        <label className={`${btn.secondary} w-full cursor-pointer focus-within:outline focus-within:outline-2`}>
          {t.form.upload}
          <input
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void start(file);
            }}
          />
        </label>
      )}
      <p role="status" className="text-sm font-semibold">
        {message}
      </p>
    </div>
  );
}
