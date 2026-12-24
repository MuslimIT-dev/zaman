'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import {
  updateScheduleRulesAction,
  addExceptionAction,
  deleteExceptionAction,
} from '@/app/actions/schedule';
import { CalendarIcon, PlusIcon } from './icons';

export type ScheduleLocation = {
  id: string;
  name: string;
  timezone: string;
  isOnline: boolean;
  isActive: boolean;
};

export type DayRule = {
  dayOfWeek: number; // 0 = Sunday ... 6 = Saturday (google.type.DayOfWeek)
  isWorkingDay: boolean;
  workStartHour: number;
  workStartMin: number;
  workEndHour: number;
  workEndMin: number;
  restStartHour: number;
  restStartMin: number;
  restEndHour: number;
  restEndMin: number;
  bufferBetweenSlotsMins: number;
  slotStepMins: number;
};

export type ScheduleException = {
  id: string;
  date: string; // "2025-10-01"
  type: number; // 1 = day_off, 2 = custom_hours, 3 = vacation
  isFullDay: boolean;
  customStartHour: number;
  customStartMin: number;
  customEndHour: number;
  customEndMin: number;
  restStartHour: number;
  restStartMin: number;
  restEndHour: number;
  restEndMin: number;
  reason: string;
};

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

const DEFAULT_RULE: Omit<DayRule, 'dayOfWeek'> = {
  isWorkingDay: false,
  workStartHour: 9,
  workStartMin: 0,
  workEndHour: 18,
  workEndMin: 0,
  restStartHour: 0,
  restStartMin: 0,
  restEndHour: 0,
  restEndMin: 0,
  bufferBetweenSlotsMins: 10,
  slotStepMins: 30,
};

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function timeLabel(h: number, m: number) {
  return `${pad2(h)}:${pad2(m)}`;
}

function normalizeRule(dayOfWeek: number, source?: Partial<DayRule>): DayRule {
  return {
    dayOfWeek,
    ...DEFAULT_RULE,
    ...(source ?? {}),
  };
}

export function ScheduleView({
  locations,
  initialLocationId,
  initialRules,
  initialExceptions,
}: {
  locations: ScheduleLocation[];
  initialLocationId: string;
  initialRules: DayRule[];
  initialExceptions: ScheduleException[];
}) {
  const t = useTranslations('schedule');
  const [pending, startTransition] = useTransition();

  const [locationId, setLocationId] = useState(initialLocationId);
  const [rules, setRules] = useState<DayRule[]>(() => {
    const byDay = new Map(initialRules.map((r) => [r.dayOfWeek, r]));
    return Array.from({ length: 7 }, (_, i) => normalizeRule(i, byDay.get(i)));
  });
  const [exceptions, setExceptions] = useState<ScheduleException[]>(initialExceptions);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const byDay = new Map(initialRules.map((r) => [r.dayOfWeek, r]));
    setRules(Array.from({ length: 7 }, (_, i) => normalizeRule(i, byDay.get(i))));
  }, [initialRules]);

  useEffect(() => {
    setExceptions(initialExceptions);
  }, [initialExceptions]);

  const currentLocation = useMemo(
    () => locations.find((l) => l.id === locationId),
    [locations, locationId],
  );

  const updateRule = (dayOfWeek: number, patch: Partial<DayRule>) => {
    setRules((prev) =>
      prev.map((r) => (r.dayOfWeek === dayOfWeek ? { ...r, ...patch } : r)),
    );
  };

  const handleSaveRules = () => {
    setError(null);
    setSaved(false);
    if (!locationId) {
      setError('location_required');
      return;
    }
    startTransition(async () => {
      const res = await updateScheduleRulesAction(
        locationId,
        rules.map((r) => ({
          dayOfWeek: r.dayOfWeek,
          isWorkingDay: r.isWorkingDay,
          workStartHour: r.workStartHour,
          workStartMin: r.workStartMin,
          workEndHour: r.workEndHour,
          workEndMin: r.workEndMin,
          restStartHour: r.restStartHour,
          restStartMin: r.restStartMin,
          restEndHour: r.restEndHour,
          restEndMin: r.restEndMin,
          bufferBetweenSlotsMins: r.bufferBetweenSlotsMins,
          slotStepMins: r.slotStepMins,
        })),
      );
      if (res.ok) setSaved(true);
      else setError(res.error);
    });
  };

  const handleAddException = (input: Omit<ScheduleException, 'id'>) => {
    setError(null);
    if (!locationId) {
      setError('location_required');
      return;
    }
    startTransition(async () => {
      const res = await addExceptionAction({
        locationId,
        date: input.date,
        type: input.type,
        isFullDay: input.isFullDay,
        customStartHour: input.customStartHour,
        customStartMin: input.customStartMin,
        customEndHour: input.customEndHour,
        customEndMin: input.customEndMin,
        restStartHour: input.restStartHour,
        restStartMin: input.restStartMin,
        restEndHour: input.restEndHour,
        restEndMin: input.restEndMin,
        reason: input.reason,
      });
      if (!res.ok) setError(res.error);
    });
  };

  const handleDeleteException = (id: string) => {
    setError(null);
    startTransition(async () => {
      const res = await deleteExceptionAction(id);
      if (!res.ok) setError(res.error);
    });
  };

  const errorText = (code: string) => {
    if (code === 'unauthorized') return t('errors.unauthorized');
    if (code === 'location_required') return t('errors.locationRequired');
    if (code === 'date_required') return t('errors.dateRequired');
    return t('errors.unknown');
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

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-card-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleSaveRules}
            disabled={pending || !locationId}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-60"
          >
            {pending ? t('saving') : t('saveRules')}
          </button>
        </div>
      </div>

      {locations.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {t('noLocations')}
        </div>
      )}

      {locations.length > 0 && (
        <>
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <CalendarIcon className="h-5 w-5 text-primary" />
                {t('weeklyRules')}
              </h2>
              {currentLocation && (
                <span className="text-xs text-muted-foreground">
                  {currentLocation.timezone}
                </span>
              )}
            </div>

            <div className="space-y-3">
              {rules.map((rule) => {
                const dayKey = DAY_KEYS[rule.dayOfWeek] ?? 'mon';
                return (
                  <div
                    key={rule.dayOfWeek}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={rule.isWorkingDay}
                            onChange={(e) =>
                              updateRule(rule.dayOfWeek, {
                                isWorkingDay: e.target.checked,
                              })
                            }
                            className="accent-primary"
                          />
                          <span className="text-sm font-semibold capitalize">
                            {t(`days.${dayKey}`)}
                          </span>
                        </label>
                      </div>

                      {rule.isWorkingDay && (
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <TimeSelect
                            label={t('workStart')}
                            hour={rule.workStartHour}
                            minute={rule.workStartMin}
                            onChangeHour={(h) =>
                              updateRule(rule.dayOfWeek, { workStartHour: h })
                            }
                            onChangeMin={(m) =>
                              updateRule(rule.dayOfWeek, { workStartMin: m })
                            }
                          />
                          <span className="text-muted-foreground">—</span>
                          <TimeSelect
                            label={t('workEnd')}
                            hour={rule.workEndHour}
                            minute={rule.workEndMin}
                            onChangeHour={(h) =>
                              updateRule(rule.dayOfWeek, { workEndHour: h })
                            }
                            onChangeMin={(m) =>
                              updateRule(rule.dayOfWeek, { workEndMin: m })
                            }
                          />
                          <TimeSelect
                            label={t('restStart')}
                            hour={rule.restStartHour}
                            minute={rule.restStartMin}
                            onChangeHour={(h) =>
                              updateRule(rule.dayOfWeek, { restStartHour: h })
                            }
                            onChangeMin={(m) =>
                              updateRule(rule.dayOfWeek, { restStartMin: m })
                            }
                          />
                          <span className="text-muted-foreground">—</span>
                          <TimeSelect
                            label={t('restEnd')}
                            hour={rule.restEndHour}
                            minute={rule.restEndMin}
                            onChangeHour={(h) =>
                              updateRule(rule.dayOfWeek, { restEndHour: h })
                            }
                            onChangeMin={(m) =>
                              updateRule(rule.dayOfWeek, { restEndMin: m })
                            }
                          />
                        </div>
                      )}
                    </div>

                    {rule.isWorkingDay && (
                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                        <label className="inline-flex items-center gap-2">
                          <span className="text-muted-foreground">{t('slotStep')}</span>
                          <input
                            type="number"
                            min={5}
                            max={240}
                            value={rule.slotStepMins}
                            onChange={(e) =>
                              updateRule(rule.dayOfWeek, {
                                slotStepMins: Math.max(5, Number(e.target.value) || 0),
                              })
                            }
                            className="w-20 rounded-lg border border-border bg-card px-2 py-1 text-sm text-foreground"
                          />
                          <span className="text-muted-foreground">{t('minutes')}</span>
                        </label>
                        <label className="inline-flex items-center gap-2">
                          <span className="text-muted-foreground">{t('buffer')}</span>
                          <input
                            type="number"
                            min={0}
                            max={120}
                            value={rule.bufferBetweenSlotsMins}
                            onChange={(e) =>
                              updateRule(rule.dayOfWeek, {
                                bufferBetweenSlotsMins: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-20 rounded-lg border border-border bg-card px-2 py-1 text-sm text-foreground"
                          />
                          <span className="text-muted-foreground">{t('minutes')}</span>
                        </label>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {saved && (
              <p className="mt-4 text-sm text-success">{t('saved')}</p>
            )}
            {error && (
              <p className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                {errorText(error)}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-base font-semibold">{t('exceptionsTitle')}</h2>

            <ExceptionForm onAdd={handleAddException} pending={pending} t={t} />

            {exceptions.length === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
                {t('noExceptions')}
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {exceptions.map((ex) => (
                  <li
                    key={ex.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{ex.date}</p>
                      <p className="text-xs text-muted-foreground">
                        {ex.type === 1
                          ? t('exceptions.typeDayOff')
                          : ex.type === 2
                            ? t('exceptions.typeCustomHours')
                            : t('exceptions.typeVacation')}
                        {ex.reason ? ` · ${ex.reason}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteException(ex.id)}
                      disabled={pending}
                      className="rounded-lg border border-danger/40 px-3 py-1.5 text-xs font-medium text-danger transition hover:bg-danger/10 disabled:opacity-50"
                    >
                      {t('delete')}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function TimeSelect({
  label,
  hour,
  minute,
  onChangeHour,
  onChangeMin,
}: {
  label: string;
  hour: number;
  minute: number;
  onChangeHour: (h: number) => void;
  onChangeMin: (m: number) => void;
}) {
  return (
    <label className="inline-flex items-center gap-1">
      <span className="text-muted-foreground">{label}</span>
      <select
        value={hour}
        onChange={(e) => onChangeHour(Number(e.target.value))}
        className="rounded-lg border border-border bg-card px-2 py-1 text-sm text-foreground"
      >
        {HOURS.map((h) => (
          <option key={h} value={h}>
            {pad2(h)}
          </option>
        ))}
      </select>
      <span>:</span>
      <select
        value={minute}
        onChange={(e) => onChangeMin(Number(e.target.value))}
        className="rounded-lg border border-border bg-card px-2 py-1 text-sm text-foreground"
      >
        {MINUTES.map((m) => (
          <option key={m} value={m}>
            {pad2(m)}
          </option>
        ))}
      </select>
    </label>
  );
}

function ExceptionForm({
  onAdd,
  pending,
  t,
}: {
  onAdd: (input: Omit<ScheduleException, 'id'>) => void;
  pending: boolean;
  t: (key: string) => string;
}) {
  const [date, setDate] = useState('');
  const [type, setType] = useState(1);
  const [isFullDay, setIsFullDay] = useState(true);
  const [reason, setReason] = useState('');

  const submit = () => {
    if (!date) return;
    onAdd({
      date,
      type,
      isFullDay,
      customStartHour: 9,
      customStartMin: 0,
      customEndHour: 18,
      customEndMin: 0,
      restStartHour: 13,
      restStartMin: 0,
      restEndHour: 14,
      restEndMin: 0,
      reason,
    });
    setDate('');
    setReason('');
  };

  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-medium">{t('exceptions.date')}</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs font-medium">{t('exceptions.type')}</label>
          <select
            value={type}
            onChange={(e) => setType(Number(e.target.value))}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
          >
            <option value={1}>{t('exceptions.typeDayOff')}</option>
            <option value={2}>{t('exceptions.typeCustomHours')}</option>
            <option value={3}>{t('exceptions.typeVacation')}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium">{t('exceptions.reason')}</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground"
          />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={isFullDay}
            onChange={(e) => setIsFullDay(e.target.checked)}
            className="accent-primary"
          />
          {t('exceptions.fullDay')}
        </label>
        <button
          type="button"
          onClick={submit}
          disabled={pending || !date}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-50"
        >
          <PlusIcon className="h-3.5 w-3.5" />
          {t('exceptions.add')}
        </button>
      </div>
    </div>
  );
}