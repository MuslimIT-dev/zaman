'use client';

import { useActionState } from 'react';
import { registerAction, type AuthActionResult } from '@/app/actions/auth';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export function RegisterForm({ returnTo }: { returnTo: string }) {
  const [state, formAction, pending] = useActionState<
    AuthActionResult | null,
    FormData
  >(registerAction, null);
  const t = useTranslations('auth');

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="returnTo" value={returnTo} />

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-foreground">
          {t('name')}
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          autoComplete="name"
          className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-foreground">
          {t('email')}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-foreground">
          {t('password')}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="new-password"
          minLength={8}
          className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <fieldset>
        <legend className="mb-2 block text-sm font-medium text-foreground">
          {t('role')}
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="cursor-pointer rounded-xl border border-border bg-background p-3 transition has-[:checked]:border-primary has-[:checked]:bg-primary/10">
            <div className="flex items-center gap-2">
              <input type="radio" name="role" value="client" defaultChecked className="accent-primary" />
              <span className="text-sm font-semibold text-foreground">{t('roleClient')}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{t('roleClientDesc')}</p>
          </label>
          <label className="cursor-pointer rounded-xl border border-border bg-background p-3 transition has-[:checked]:border-primary has-[:checked]:bg-primary/10">
            <div className="flex items-center gap-2">
              <input type="radio" name="role" value="master" className="accent-primary" />
              <span className="text-sm font-semibold text-foreground">{t('roleMaster')}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{t('roleMasterDesc')}</p>
          </label>
        </div>
      </fieldset>

      {state && 'error' in state && (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? t('regLoading') : t('regButton')}
      </button>

      <div className="border-t border-border pt-4">
        <Link
          href={returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : '/login'}
          className="flex w-full items-center justify-center rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-card-foreground transition hover:bg-muted"
        >
          {t('loginLink')}
        </Link>
      </div>
    </form>
  );
}