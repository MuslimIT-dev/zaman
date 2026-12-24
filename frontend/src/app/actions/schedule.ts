'use server';

import { revalidatePath } from 'next/cache';
import { scheduleClient, locationClient } from '@/lib/rpc';
import { getAccessToken } from '@/lib/auth-server';

export type ScheduleActionResult =
  | { ok: true }
  | { ok: false; error: string };

function toProtoDayOfWeek(jsDay: number): number {
  // JS: 0 = Sun ... 6 = Sat
  // proto: 1 = SUN ... 7 = SAT
  return jsDay + 1;
}

export async function updateScheduleRulesAction(
  locationId: string,
  rules: Array<{
    dayOfWeek: number;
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
  }>,
): Promise<ScheduleActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };
  if (!locationId) return { ok: false, error: 'location_required' };

  try {
    await scheduleClient.updateScheduleRules(
      {
        locationId,
        rules: rules.map((r) => ({
          id: '',
          locationId,
          dayOfWeek: toProtoDayOfWeek(r.dayOfWeek) as never,
          isWorkingDay: r.isWorkingDay,
          workStart: { hours: r.workStartHour, minutes: r.workStartMin, seconds: 0, nanos: 0 },
          workEnd: { hours: r.workEndHour, minutes: r.workEndMin, seconds: 0, nanos: 0 },
          restStart: { hours: r.restStartHour, minutes: r.restStartMin, seconds: 0, nanos: 0 },
          restEnd: { hours: r.restEndHour, minutes: r.restEndMin, seconds: 0, nanos: 0 },
          bufferBetweenSlotsMins: r.bufferBetweenSlotsMins,
          slotStepMins: r.slotStepMins,
        })) as never,
      },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[updateScheduleRulesAction]', e);
    return { ok: false, error: 'unknown' };
  }

  try {
    revalidatePath('/', 'layout');
  } catch { }

  return { ok: true };
}

export async function addExceptionAction(input: {
  locationId: string;
  date: string;
  type: number;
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
}): Promise<ScheduleActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };
  if (!input.locationId) return { ok: false, error: 'location_required' };
  if (!input.date) return { ok: false, error: 'date_required' };

  try {
    await scheduleClient.addException(
      {
        locationId: input.locationId,
        date: input.date,
        type: input.type as never,
        isFullDay: input.isFullDay,
        customStart: { hours: input.customStartHour, minutes: input.customStartMin, seconds: 0, nanos: 0 },
        customEnd: { hours: input.customEndHour, minutes: input.customEndMin, seconds: 0, nanos: 0 },
        restStart: { hours: input.restStartHour, minutes: input.restStartMin, seconds: 0, nanos: 0 },
        restEnd: { hours: input.restEndHour, minutes: input.restEndMin, seconds: 0, nanos: 0 },
        reason: input.reason,
      },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[addExceptionAction]', e);
    return { ok: false, error: 'unknown' };
  }

  try {
    revalidatePath('/', 'layout');
  } catch { }

  return { ok: true };
}

export async function deleteExceptionAction(
  exceptionId: string,
): Promise<ScheduleActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await scheduleClient.deleteException(
      { exceptionId },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[deleteExceptionAction]', e);
    return { ok: false, error: 'unknown' };
  }

  try {
    revalidatePath('/', 'layout');
  } catch { }

  return { ok: true };
}

export async function listLocationsForScheduleAction(): Promise<
  { ok: true; locations: Array<{ id: string; name: string; timezone: string; isOnline: boolean; isActive: boolean }> }
  | { ok: false; error: string }
> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    const res = await locationClient.listLocations(
      { masterId: '', onlyActive: false },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return {
      ok: true,
      locations: (res.locations ?? []).map((l) => ({
        id: l.id,
        name: l.name,
        timezone: l.timezone,
        isOnline: l.isOnline,
        isActive: l.isActive,
      })),
    };
  } catch (e) {
    console.error('[listLocationsForScheduleAction]', e);
    return { ok: false, error: 'unknown' };
  }
}