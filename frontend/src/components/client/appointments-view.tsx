'use client';

import { useMemo, useState, useTransition } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { cancelAppointmentAction } from '@/app/actions/booking';
import { CalendarIcon } from './icons';

export type AppointmentView = {
  id: string;
  title: string;
  masterName: string;
  locationName: string;
  address: string;
  startIso: string | null;
  endIso: string | null;
  timezone: string;
  status:
    | 'pending'
    | 'confirmed'
    | 'completed'
    | 'cancelled_by_client'
    | 'cancelled_by_master'
    | 'no_show';
  paymentStatus: 'unspecified' | 'pending' | 'paid' | 'refunded' | 'failed';
  price: number;
  currency: string;
  isOnline: boolean;
  meetingUrl: string | null;
  cancelReason: string | null;
};

type StatusFilter = 'upcoming' | 'past' | 'cancelled' | 'all';

function formatRange(
  startIso: string | null,
  endIso: string | null,
  timezone: string,
  locale: string,
) {
  if (!startIso) return '';
  const start = new Date(startIso);
  if (Number.isNaN(start.getTime())) return '';

  const dateFmt = new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: timezone || undefined,
  });
  const timeFmt = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone || undefined,
  });

  if (!endIso) return `${dateFmt.format(start)} · ${timeFmt.format(start)}`;

  const end = new Date(endIso);
  if (Number.isNaN(end.getTime())) {
    return `${dateFmt.format(start)} · ${timeFmt.format(start)}`;
  }
  return `${dateFmt.format(start)} · ${timeFmt.format(start)} – ${timeFmt.format(end)}`;
}

const statusTone: Record<AppointmentView['status'], string> = {
  pending: 'bg-accent-soft text-accent',
  confirmed: 'bg-primary/15 text-primary',
  completed: 'bg-success/15 text-success',
  cancelled_by_client: 'bg-danger/10 text-danger',
  cancelled_by_master: 'bg-danger/10 text-danger',
  no_show: 'bg-danger/10 text-danger',
};

export function AppointmentsView({
  appointments,
}: {
  appointments: AppointmentView[];
}) {
  const t = useTranslations('appointments');
  const locale = useLocale();
  const [filter, setFilter] = useState<StatusFilter>('upcoming');
  const [pending, startTransition] = useTransition();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  const now = Date.now();

  const filtered = useMemo(() => {
    const isCancelled = (s: AppointmentView['status']) =>
      s === 'cancelled_by_client' ||
      s === 'cancelled_by_master' ||
      s === 'no_show';

    const isUpcoming = (a: AppointmentView) => {
      const start = a.startIso ? new Date(a.startIso).getTime() : 0;
      return (
        start >= now &&
        (a.status === 'pending' || a.status === 'confirmed')
      );
    };

    if (filter === 'upcoming') return appointments.filter(isUpcoming);
    if (filter === 'past')
      return appointments.filter(
        (a) => a.status === 'completed' || a.status === 'no_show',
      );
    if (filter === 'cancelled')
      return appointments.filter((a) =>
        ['cancelled_by_client', 'cancelled_by_master'].includes(a.status),
      );
    return appointments;
  }, [appointments, filter, now]);

  const counts = useMemo(() => {
    const isCancelled = (s: AppointmentView['status']) =>
      s === 'cancelled_by_client' ||
      s === 'cancelled_by_master' ||
      s === 'no_show';

    return {
      upcoming: appointments.filter((a) => {
        const start = a.startIso ? new Date(a.startIso).getTime() : 0;
        return (
          start >= now &&
          (a.status === 'pending' || a.status === 'confirmed')
        );
      }).length,
      past: appointments.filter((a) => a.status === 'completed').length,
      cancelled: appointments.filter((a) => isCancelled(a.status)).length,
      all: appointments.length,
    };
  }, [appointments, now]);

  const handleCancel = (id: string) => {
    startTransition(async () => {
      await cancelAppointmentAction(id, reason.trim());
      setConfirmingId(null);
      setReason('');
    });
  };

  const filterLabels: Record<StatusFilter, string> = {
    upcoming: t('filterUpcoming'),
    past: t('filterPast'),
    cancelled: t('filterCancelled'),
    all: t('filterAll'),
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Link
          href="/masters"
          className="inline-flex w-fit rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
        >
          {t('bookNew')}
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(filterLabels) as StatusFilter[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              filter === key
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {filterLabels[key]}
            <span className="ml-1.5 text-[11px] opacity-70">
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CalendarIcon className="h-6 w-6" />
          </div>
          <p className="text-sm text-muted-foreground">{t('empty')}</p>
          <Link
            href="/masters"
            className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            {t('findMaster')}
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((a) => {
            const canCancel =
              a.status === 'pending' || a.status === 'confirmed';
            const startMs = a.startIso ? new Date(a.startIso).getTime() : 0;
            const isFuture = startMs > Date.now();
            const showCancel = canCancel && isFuture;

            return (
              <li
                key={a.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <CalendarIcon className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold">{a.title}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusTone[a.status]}`}
                        >
                          {t(`status_${a.status}`)}
                        </span>
                        {a.isOnline && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            {t('online')}
                          </span>
                        )}
                      </div>

                      {a.masterName && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {t('withMaster', { name: a.masterName })}
                        </p>
                      )}

                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatRange(a.startIso, a.endIso, a.timezone, locale)}
                      </p>

                      {a.locationName && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {a.locationName}
                          {a.address ? ` · ${a.address}` : ''}
                        </p>
                      )}

                      {a.cancelReason && (
                        <p className="mt-2 rounded-lg bg-danger/10 px-3 py-1.5 text-xs text-danger">
                          {t('cancelReasonLabel')}: {a.cancelReason}
                        </p>
                      )}

                      {a.meetingUrl && a.isOnline && (
                        <a
                          href={a.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-border"
                        >
                          {t('joinMeeting')}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="text-sm font-semibold text-primary">
                      {a.price > 0
                        ? `${a.price} ${a.currency}`
                        : t('free')}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {t(`payment_${a.paymentStatus}`)}
                    </span>

                    {showCancel && (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingId(a.id);
                          setReason('');
                        }}
                        disabled={pending}
                        className="rounded-xl border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-danger hover:text-danger disabled:opacity-50"
                      >
                        {t('cancel')}
                      </button>
                    )}
                  </div>
                </div>

                {confirmingId === a.id && (
                  <div className="mt-4 rounded-xl border border-border bg-background p-3">
                    <p className="text-xs font-medium text-foreground">
                      {t('confirmCancelTitle')}
                    </p>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={t('cancelReasonPlaceholder')}
                      rows={2}
                      className="mt-2 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingId(null);
                          setReason('');
                        }}
                        className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                      >
                        {t('keep')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancel(a.id)}
                        disabled={pending}
                        className="rounded-lg bg-danger px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-danger/90 disabled:opacity-50"
                      >
                        {pending ? t('cancelling') : t('confirmCancel')}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}