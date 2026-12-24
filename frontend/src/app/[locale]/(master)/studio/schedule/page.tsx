import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { isMaster } from '@/lib/types';
import { LOGIN_PATH, DEFAULT_CLIENT_HOME } from '@/lib/auth-config';
import { masterClient, locationClient, scheduleClient } from '@/lib/rpc';
import {
    ScheduleView,
    type DayRule,
    type ScheduleException,
    type ScheduleLocation,
} from '@/components/master/schedule-view';

export default async function StudioSchedulePage() {
    const [user, token] = await Promise.all([getCurrentUser(), getAccessToken()]);
    if (!user || !token) redirect(LOGIN_PATH);
    if (!isMaster(user)) redirect(DEFAULT_CLIENT_HOME);

    const headers = { Authorization: `Bearer ${token}` };

    const profileRes = await masterClient
        .getMyMasterProfile({}, { headers })
        .catch(() => null);

    const masterId = profileRes?.master?.id ?? '';

    const locationsRes = masterId
        ? await locationClient
            .listLocations({ masterId, onlyActive: false }, { headers })
            .catch(() => null)
        : null;

    const locations: ScheduleLocation[] = (locationsRes?.locations ?? []).map((l) => ({
        id: l.id,
        name: l.name,
        timezone: l.timezone,
        isOnline: l.isOnline,
        isActive: l.isActive,
    }));

    const initialLocationId = locations[0]?.id ?? '';

    let rules: DayRule[] = [];
    let exceptions: ScheduleException[] = [];

    if (initialLocationId) {
        const [rulesRes, exceptionsRes] = await Promise.all([
            scheduleClient
                .getScheduleRules({ locationId: initialLocationId }, { headers })
                .catch(() => null),
            scheduleClient
                .listExceptions(
                    {
                        locationId: initialLocationId,
                        fromDate: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1)
                            .toISOString()
                            .slice(0, 10),
                        toDate: new Date(new Date().getFullYear(), new Date().getMonth() + 3, 1)
                            .toISOString()
                            .slice(0, 10),
                    },
                    { headers },
                )
                .catch(() => null),
        ]);

        rules = (rulesRes?.scheduleRules ?? []).map((r) => ({
            dayOfWeek: (r.dayOfWeek as unknown as number) - 1,
            isWorkingDay: r.isWorkingDay,
            workStartHour: r.workStart?.hours ?? 9,
            workStartMin: r.workStart?.minutes ?? 0,
            workEndHour: r.workEnd?.hours ?? 18,
            workEndMin: r.workEnd?.minutes ?? 0,
            restStartHour: r.restStart?.hours ?? 13,
            restStartMin: r.restStart?.minutes ?? 0,
            restEndHour: r.restEnd?.hours ?? 14,
            restEndMin: r.restEnd?.minutes ?? 0,
            bufferBetweenSlotsMins: r.bufferBetweenSlotsMins,
            slotStepMins: r.slotStepMins,
        }));

        exceptions = (exceptionsRes?.exceptions ?? []).map((ex) => ({
            id: ex.id,
            date: ex.date
                ? `${String(ex.date.year).padStart(4, '0')}-${String(ex.date.month).padStart(2, '0')}-${String(ex.date.day).padStart(2, '0')}`
                : '',
            type: ex.type as unknown as number,
            isFullDay: ex.isFullDay,
            customStartHour: ex.customStart?.hours ?? 9,
            customStartMin: ex.customStart?.minutes ?? 0,
            customEndHour: ex.customEnd?.hours ?? 18,
            customEndMin: ex.customEnd?.minutes ?? 0,
            restStartHour: ex.restStart?.hours ?? 13,
            restStartMin: ex.restStart?.minutes ?? 0,
            restEndHour: ex.restEnd?.hours ?? 14,
            restEndMin: ex.restEnd?.minutes ?? 0,
            reason: ex.reason,
        }));
    }

    return (
        <ScheduleView
            locations={locations}
            initialLocationId={initialLocationId}
            initialRules={rules}
            initialExceptions={exceptions}
        />
    );
}