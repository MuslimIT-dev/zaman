'use client';

import { useActionState, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import {
  changePasswordAction,
  logoutAllAndRedirectAction,
  updateProfileAction,
  type ProfileActionResult,
  type SessionView,
} from '@/app/actions/profile';
import { logoutAction } from '@/app/actions/auth';
import { LogoutIcon, UserIcon } from './icons';

type ProfileUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
  timezone: string;
  emailVerified: boolean;
  roles: string[];
};

const rawTimezones =
  typeof Intl !== 'undefined' &&
  typeof (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf === 'function'
    ? (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone')
    : ['Asia/Dushanbe', 'Europe/Moscow', 'America/New_York'];

const timezones = Array.from(new Set(['UTC', ...rawTimezones])).sort((a, b) =>
  a.localeCompare(b),
);

function isLocalIp(ip: string) {
  return ip === '::1';
}

function describeDevice(ua: string) {
  if (!ua || /node/i.test(ua)) return { label: 'Server / API', isKnown: false };
  if (/Edg/i.test(ua)) return { label: 'Edge', isKnown: true };
  if (/OPR/i.test(ua)) return { label: 'Opera', isKnown: true };
  if (/Chrome/i.test(ua) && !/Edg|OPR/i.test(ua)) return { label: 'Chrome', isKnown: true };
  if (/Firefox/i.test(ua)) return { label: 'Firefox', isKnown: true };
  if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) return { label: 'Safari', isKnown: true };
  return { label: 'Unknown device', isKnown: false };
}

function relativeTime(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const diffMs = Date.now() - d.getTime();
  const diffMin = Math.round(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `${diffH} h ago`;
  const diffD = Math.round(diffH / 24);
  if (diffD === 1) return 'yesterday';
  if (diffD < 30) return `${diffD} days ago`;
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(d);
}

function formatExpires(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(d);
}

export function ProfileView({
  user,
  sessions,
}: {
  user: ProfileUser;
  sessions: SessionView[];
}) {
  const t = useTranslations('profile');
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState<'profile' | 'password' | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [pwState, pwAction, pwPending] = useActionState<ProfileActionResult | null, FormData>(
    changePasswordAction,
    null,
  );

  const initial = user.name.trim().slice(0, 1).toUpperCase() || 'Z';
  const currentTz = user.timezone || 'UTC';
  const timezoneOptions = timezones.includes(currentTz)
    ? timezones
    : [currentTz, ...timezones];

  const handleProfileSubmit = (formData: FormData) => {
    setProfileError(null);
    setSaved(null);
    startTransition(async () => {
      const res = await updateProfileAction(formData);
      if (res.ok) setSaved('profile');
      else setProfileError(res.error);
    });
  };

  const handleLogoutAll = () => {
    startTransition(async () => {
      await logoutAllAndRedirectAction();
    });
  };

  const pwErrorMessage = (code: string) => {
    switch (code) {
      case 'unauthorized':
        return t('errors.unauthorized');
      case 'fill_all':
        return t('errors.fillAll');
      case 'passwords_mismatch':
        return t('errors.mismatch');
      case 'weak_password':
        return t('errors.weakPassword');
      case 'wrong_current_password':
        return t('errors.wrongCurrent');
      case 'exposed_password':
        return t('errors.exposed');
      default:
        return t('errors.unknown');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t('title')}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-xl font-bold text-primary">
              {initial}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{user.name || '—'}</h2>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {user.roles.map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
                >
                  {role.replace('ROLE_', '').toLowerCase()}
                </span>
              ))}
              {user.emailVerified ? (
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-medium text-success">
                  {t('emailVerified')}
                </span>
              ) : (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
                  {t('emailNotVerified')}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <UserIcon className="h-5 w-5 text-primary" />
          <h2 className="text-base font-semibold">{t('profileSection')}</h2>
        </div>

        <form action={handleProfileSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium">
                {t('name')}
              </label>
              <input
                id="name"
                name="name"
                type="text"
                defaultValue={user.name}
                required
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium">
                {t('email')}
              </label>
              <input
                id="email"
                type="email"
                value={user.email}
                disabled
                className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-border bg-muted px-3.5 py-2.5 text-sm text-muted-foreground"
              />
            </div>

            <div>
              <label htmlFor="timezone" className="block text-sm font-medium">
                {t('timezone')}
              </label>
              <select
                id="timezone"
                name="timezone"
                defaultValue={currentTz}
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {timezoneOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="avatarUrl" className="block text-sm font-medium">
                {t('avatarUrl')}
              </label>
              <input
                id="avatarUrl"
                name="avatarUrl"
                type="url"
                defaultValue={user.avatarUrl}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {profileError && (
            <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              {profileError === 'name_required' ? t('errors.nameRequired') : t('errors.unknown')}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            {saved === 'profile' && (
              <span className="text-sm text-success">{t('saved')}</span>
            )}
            <button
              type="submit"
              disabled={pending}
              className="ml-auto rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-60"
            >
              {pending ? t('saving') : t('save')}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="mb-4 text-base font-semibold">{t('passwordSection')}</h2>

        <form action={pwAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="currentPassword" className="block text-sm font-medium">
                {t('currentPassword')}
              </label>
              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                autoComplete="current-password"
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium">
                {t('newPassword')}
              </label>
              <input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium">
                {t('confirmPassword')}
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {pwState && !pwState.ok && (
            <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              {pwErrorMessage(pwState.error)}
            </p>
          )}
          {pwState && pwState.ok && (
            <p className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
              {t('passwordChanged')}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pwPending}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-60"
            >
              {pwPending ? t('changing') : t('changePassword')}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-1 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold">{t('sessionsSection')}</h2>
          <button
            type="button"
            onClick={handleLogoutAll}
            disabled={pending}
            className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger transition hover:bg-danger/20 disabled:opacity-50"
          >
            {t('logoutAll')}
          </button>
        </div>
        <p className="mb-4 text-xs text-muted-foreground">
          {t('sessionsHint')}
        </p>

        {sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('noSessions')}</p>
        ) : (
          <ul className="space-y-3">
            {sessions.map((s) => {
              const device = describeDevice(s.userAgent);
              const created = relativeTime(s.createdAtIso);
              const expires = formatExpires(s.expiresAtIso);
              const localIp = isLocalIp(s.ipAddress);

              return (
                <li
                  key={s.id}
                  className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${
                    s.isCurrent
                      ? 'border-primary/40 bg-primary/5'
                      : 'border-border bg-background'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 truncate text-sm font-medium">
                      {device.isKnown ? device.label : t('unknownDevice')}
                      {s.isCurrent && (
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          {t('currentSession')}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {s.ipAddress
                        ? localIp
                          ? t('localNetwork')
                          : s.ipAddress
                        : t('unknownIp')}
                      {created ? ` · ${t('activeSince', { when: created })}` : ''}
                    </p>
                  </div>

                  {expires && (
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {t('expiresAt', { when: expires })}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="mb-1 text-base font-semibold">{t('dangerZone')}</h2>
        <p className="mb-4 text-xs text-muted-foreground">{t('logoutHint')}</p>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-sm font-semibold text-danger transition hover:bg-danger/20"
          >
            <LogoutIcon className="h-4 w-4" />
            {t('logout')}
          </button>
        </form>
      </section>
    </div>
  );
}