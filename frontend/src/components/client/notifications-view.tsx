'use client';

import { useTransition } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  deleteNotificationAction,
  markAllNotificationsAsReadAction,
  markNotificationAsReadAction,
} from '@/app/actions/notifications';
import { BellIcon } from './icons';

export type NotificationView = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  type: number;
  status: 'pending' | 'sent' | 'failed' | 'read';
  createdAtIso: string | null;
};

function formatWhen(iso: string | null, locale: string) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

const typeAccent: Record<number, 'primary' | 'accent' | 'danger'> = {
  1: 'primary',
  2: 'primary',
  3: 'danger',
  4: 'accent',
  5: 'accent',
  6: 'primary',
  7: 'danger',
  8: 'accent',
  9: 'accent',
  10: 'primary',
  11: 'primary',
};

export function NotificationsView({
  notifications,
  unreadCount,
}: {
  notifications: NotificationView[];
  unreadCount: number;
}) {
  const t = useTranslations('notifications');
  const locale = useLocale();
  const [pending, startTransition] = useTransition();

  const handleMarkRead = (id: string) => {
    startTransition(async () => {
      await markNotificationAsReadAction(id);
    });
  };

  const handleMarkAll = () => {
    startTransition(async () => {
      await markAllNotificationsAsReadAction();
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      await deleteNotificationAction(id);
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unreadCount > 0
              ? t('unreadCount', { count: unreadCount })
              : t('allRead')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAll}
          disabled={pending || unreadCount === 0}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-card-foreground transition hover:bg-muted disabled:opacity-50"
        >
          {t('markAllRead')}
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BellIcon className="h-6 w-6" />
          </div>
          <p className="text-sm text-muted-foreground">{t('empty')}</p>
          <Link
            href="/app"
            className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            {t('backToDashboard')}
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => {
            const accent = typeAccent[n.type] ?? 'primary';
            const unread = n.status !== 'read';
            const toneClasses =
              accent === 'danger'
                ? 'bg-danger/10 text-danger'
                : accent === 'accent'
                  ? 'bg-accent-soft text-accent'
                  : 'bg-primary/15 text-primary';

            return (
              <li
                key={n.id}
                className={`rounded-2xl border bg-card p-4 transition sm:p-5 ${
                  unread
                    ? 'border-primary/40 shadow-sm'
                    : 'border-border opacity-90'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${toneClasses}`}
                  >
                    <BellIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold sm:text-base">
                        {n.title || t('untitled')}
                      </h3>
                      {unread && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                      )}
                    </div>

                    {n.body && (
                      <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                        {n.body}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{formatWhen(n.createdAtIso, locale)}</span>

                      {n.link && (
                        <Link
                          href={n.link}
                          className="rounded-lg bg-muted px-2.5 py-1 font-medium text-foreground transition hover:bg-border"
                        >
                          {t('open')}
                        </Link>
                      )}

                      {unread && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(n.id)}
                          disabled={pending}
                          className="rounded-lg bg-primary/10 px-2.5 py-1 font-medium text-primary transition hover:bg-primary/20 disabled:opacity-50"
                        >
                          {t('markRead')}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDelete(n.id)}
                        disabled={pending}
                        className="rounded-lg px-2.5 py-1 font-medium text-muted-foreground transition hover:text-danger disabled:opacity-50"
                      >
                        {t('delete')}
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}