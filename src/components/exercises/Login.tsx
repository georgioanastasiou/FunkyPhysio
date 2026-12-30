'use client';

import { useActionState } from 'react';
import { login } from '@/server/exercises/actions';
import { t } from './strings';
import { btn, card, h1, input, label } from './ui';

export default function Login() {
  const [error, action, busy] = useActionState(login, null);
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-sm flex-col justify-center gap-4 px-4 py-8">
      <p className="text-lg font-bold">{t.brand}</p>
      <h1 className={h1}>{t.login.title}</h1>
      <form className={`${card} space-y-3`} action={action}>
        <label className="block">
          <span className={label}>{t.login.email}</span>
          <input name="email" type="email" required autoComplete="username" className={input} />
        </label>
        <label className="block">
          <span className={label}>{t.login.password}</span>
          <input name="password" type="password" required autoComplete="current-password" className={input} />
        </label>
        <p role="alert" className="font-semibold">
          {error}
        </p>
        <button type="submit" disabled={busy} className={`${btn.primary} w-full`}>
          {t.login.submit}
        </button>
      </form>
    </main>
  );
}
