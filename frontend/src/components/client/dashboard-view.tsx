'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { BookIcon, CalendarIcon } from './icons';

export type DashboardAppointment = {
  id: string;
  title: string;
  masterName: string;
  startIso: string | null;
  timezone: string;
  status: 'confirmed' | 'pending';
  isOnline: boolean;
};

export type DashboardRecommendation = {
  id: string;
  title: string;
  category: string;
  price: number;
  durationMins: number;
};

export type DashboardCourse = {
  id: string;
  title: string;
  mentor: string;
  progress: number;
};

function formatDateTime(iso: string | null, timezone: string, locale: string) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone || undefined,
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function formatDuration(mins: number, t: (key: string, values?: Record<string, string | number>) => string) {
  if (mins <= 0) return '';
  if (mins < 60) return t('durationMin', { count: mins });
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  return rest === 0
    ? t('durationHour', { count: hours })
    : t('durationHourMin', { hours, mins: rest });
}

export function DashboardView({
  userName,
  appointments,
  recommendations,
  courses,
}: {
  userName: string;
  appointments: DashboardAppointment[];
  recommendations: DashboardRecommendation[];
  courses: DashboardCourse[];
}) {
  const t = useTranslations('client');
  const locale = useLocale();
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'pending'>('all');

  const firstName = userName.trim().split(/\s+/)[0] || userName;
  const visible =
    filter === 'all'
      ? appointments
      : appointments.filter((a) => a.status === filter);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t('welcome', { name: firstName })}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('upcomingSubtitle')}
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) =>
            setFilter(e.target.value as 'all' | 'confirmed' | 'pending')
          }
          className="w-fit rounded-xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">{t('filterAll')}</option>
          <option value="confirmed">{t('filterConfirmed')}</option>
          <option value="pending">{t('filterPending')}</option>
        </select>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">{t('upcomingAppointments')}</h2>
          <Link
            href="/app/appointments"
            className="text-xs font-medium text-primary hover:underline"
          >
            {t('seeAll')}
          </Link>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">{t('noAppointments')}</p>
            <Link
              href="/masters"
              className="mt-3 inline-flex rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
            >
              {t('findMaster')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                    item.status === 'pending'
                      ? 'bg-accent-soft text-accent'
                      : 'bg-primary/15 text-primary'
                  }`}
                >
                  <CalendarIcon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-semibold">{item.title}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        item.status === 'confirmed'
                          ? 'bg-primary/15 text-primary'
                          : 'bg-accent-soft text-accent'
                      }`}
                    >
                      {item.status === 'confirmed'
                        ? t('statusConfirmed')
                        : t('statusPending')}
                    </span>
                  </div>

                  {item.masterName && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t('withMaster', { name: item.masterName })}
                    </p>
                  )}

                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDateTime(item.startIso, item.timezone, locale)}
                  </p>

                  {item.isOnline && (
                    <span className="mt-2 inline-flex rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {t('online')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">{t('currentCourses')}</h2>
          <Link
            href="/app/courses"
            className="text-xs font-medium text-primary hover:underline"
          >
            {t('seeAll')}
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">{t('noCourses')}</p>
            <Link
              href="/courses"
              className="mt-3 inline-flex rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
            >
              {t('browseCourses')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {courses.map((course) => (
              <div
                key={course.id}
                className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <BookIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{course.title}</h3>
                    <p className="text-xs text-muted-foreground">{course.mentor}</p>
                  </div>
                  <span className="text-sm font-semibold">{course.progress}%</span>
                </div>

                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">{t('recommendations')}</h2>
          <Link
            href="/masters"
            className="text-xs font-medium text-primary hover:underline"
          >
            {t('seeAll')}
          </Link>
        </div>

        {recommendations.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            {t('noRecommendations')}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendations.map((item, index) => {
              const tone = index % 2 === 0 ? 'primary' : 'accent';
              return (
                <div
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <div
                    className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${
                      tone === 'accent'
                        ? 'bg-accent-soft text-accent'
                        : 'bg-primary/15 text-primary'
                    }`}
                  >
                    <BookIcon className="h-5 w-5" />
                  </div>
                  <p className="text-xs text-muted-foreground">{item.category}</p>
                  <h3 className="mt-0.5 line-clamp-1 font-semibold">{item.title}</h3>
                  {item.durationMins > 0 && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDuration(item.durationMins, t)}
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-primary">
                      {item.price > 0
                        ? t('priceFrom', { price: item.price })
                        : t('free')}
                    </span>
                    <Link
                      href="/masters"
                      className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
                    >
                      {t('view')}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}