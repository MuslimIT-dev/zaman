'use client';

import { Link } from '@/i18n/navigation';
import { useAuth } from '@/providers/auth-provider';
import { isMaster } from '@/lib/types';
import { logoutAction } from '@/app/actions/auth';
import { useTranslations } from 'next-intl';

export function UserMenu() {
  const { user } = useAuth();
  const t = useTranslations('nav');

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          {t('login')}
        </Link>
        <Link
          href="/register"
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
        >
          {t('register')}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {isMaster(user) && (
        <Link
          href="/studio"
          className="hidden rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium text-card-foreground transition hover:bg-muted sm:inline-flex"
        >
          {t('studio')}
        </Link>
      )}

      <Link
        href="/app"
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary-foreground/20 text-xs font-bold">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <span className="max-w-24 truncate">{user.name}</span>
      </Link>

      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-xl px-2.5 py-2 text-sm font-medium text-muted-foreground transition hover:text-danger"
        >
          {t('logout')}
        </button>
      </form>
    </div>
  );
}