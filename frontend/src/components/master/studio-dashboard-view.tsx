'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import {
  CalendarIcon,
  PlusIcon,
  UsersIcon,
  WalletIcon,
} from './icons';

export type MasterAppointment = {
  id: string;
  clientName: string;
  serviceName: string;
  startIso: string | null;
  endIso: string | null;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  isOnline: boolean;
};

export type MasterDay = {
  dateIso: string;
  appointments: MasterAppointment[];
};

export type MasterEarnings = {
  amount: number;
  currency: string;
  period: string;
};

export type MasterStudent = {
  id: string;
  name: string;
  service: string;
  sessionsCount: number;
};

function formatTime(iso: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
}

const statusTone: Record<MasterAppointment['status'], string> = {
  pending: 'bg-accent-soft text-accent',
  confirmed: 'bg-primary/15 text-primary',
  completed: 'bg-success/15 text-success',
  cancelled: 'bg-danger/10 text-danger',
  no_show: 'bg-danger/10 text-danger',
};

export function StudioDashboardView({
  userName,
  todayIso,
  todayAppointments,
  earnings,
  students,
  servicesCount,
}: {
  userName: string;
  todayIso: string;
  todayAppointments: MasterAppointment[];
  earnings: MasterEarnings;
  students: MasterStudent[];
  servicesCount: number;
}) {
  const t = useTranslations('master');
  const [filter, setFilter] = useState<'today' | 'week' | 'month'>('today');

  const firstName = userName.trim().split(/\s+/)[0] || userName;
  const todayLabel = formatDate(todayIso);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t('welcome', { name: firstName })}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{todayLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as 'today' | 'week' | 'month')}
            className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="today">{t('today')}</option>
            <option value="week">{t('thisWeek')}</option>
            <option value="month">{t('thisMonth')}</option>
          </select>
          <Link
            href="/studio/services/new"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            <PlusIcon className="h-4 w-4" />
            {t('addService')}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <CalendarIcon className="h-5 w-5 text-primary" />
              {t('dailySchedule')}
            </h2>
            <Link
              href="/studio/schedule"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('seeAll')}
            </Link>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-background p-8 text-center">
              <p className="text-sm text-muted-foreground">{t('noAppointmentsToday')}</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {todayAppointments.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-xs font-bold text-primary">
                      {formatTime(a.startIso)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{a.clientName || t('client')}</p>
                      <p className="truncate text-xs text-muted-foreground">{a.serviceName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {a.isOnline && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {t('online')}
                      </span>
                    )}
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusTone[a.status]}`}>
                      {t(`status_${a.status}`)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
            <WalletIcon className="h-5 w-5 text-primary" />
            {t('earningsReport')}
          </h2>
          <p className="text-3xl font-bold tracking-tight">
            {earnings.amount > 0 ? `${earnings.amount} ${earnings.currency}` : '0'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{earnings.period}</p>

          <Link
            href="/studio/wallet"
            className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium transition hover:bg-muted"
          >
            {t('openWallet')}
          </Link>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <UsersIcon className="h-5 w-5 text-primary" />
              {t('recentStudents')}
            </h2>
            <Link
              href="/studio/students"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('seeAll')}
            </Link>
          </div>

          {students.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
              {t('noStudents')}
            </p>
          ) : (
            <ul className="space-y-2">
              {students.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl bg-background p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{s.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{s.service}</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-muted-foreground">
                    {t('sessionsCount', { count: s.sessionsCount })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold">{t('courseManagement')}</h2>
            <Link
              href="/studio/courses"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('seeAll')}
            </Link>
          </div>

          <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center">
            <p className="text-sm text-muted-foreground">{t('coursesSoon')}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('servicesAvailable', { count: servicesCount })}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}