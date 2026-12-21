import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { isMaster } from '@/lib/types';
import { LOGIN_PATH, DEFAULT_CLIENT_HOME } from '@/lib/auth-config';
import {
  bookingClient,
  masterClient,
  serviceClient,
  paymentClient,
} from '@/lib/rpc';
import { AppointmentStatus } from '@/gen/booking/v1/booking_pb';
import {
  StudioDashboardView,
  type MasterAppointment,
  type MasterStudent,
} from '@/components/master/studio-dashboard-view';

const statusMap: Record<AppointmentStatus, MasterAppointment['status']> = {
  [AppointmentStatus.UNSPECIFIED]: 'pending',
  [AppointmentStatus.PENDING]: 'pending',
  [AppointmentStatus.CONFIRMED]: 'confirmed',
  [AppointmentStatus.CANCELLED_BY_CLIENT]: 'cancelled',
  [AppointmentStatus.CANCELLED_BY_MASTER]: 'cancelled',
  [AppointmentStatus.COMPLETED]: 'completed',
  [AppointmentStatus.NO_SHOW]: 'no_show',
};

function todayRangeIso() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  return {
    fromIso: start.toISOString().slice(0, 10),
    toIso: end.toISOString().slice(0, 10),
    todayIso: now.toISOString(),
  };
}

export default async function MasterDashboardPage() {
  const [user, token] = await Promise.all([getCurrentUser(), getAccessToken()]);
  if (!user || !token) redirect(LOGIN_PATH);
  if (!isMaster(user)) redirect(DEFAULT_CLIENT_HOME);

  const headers = { Authorization: `Bearer ${token}` };
  const { fromIso, toIso, todayIso } = todayRangeIso();

  const [appointmentsRes, profileRes, servicesRes, paymentsRes] =
    await Promise.all([
      bookingClient
        .listMasterAppointments(
          {
            masterId: user.id,
            locationId: '',
            statusFilter: AppointmentStatus.UNSPECIFIED,
            fromDate: fromIso,
            toDate: toIso,
            pageSize: 50,
            pageToken: '',
          },
          { headers },
        )
        .catch(() => null),
      masterClient
        .getMyMasterProfile({}, { headers })
        .catch(() => null),
      serviceClient
        .getMyServices({}, { headers })
        .catch(() => null),
      paymentClient
        .listMyPayments(
          { statusFilter: 0, purposeFilter: 0, pageSize: 20, pageToken: '' },
          { headers },
        )
        .catch(() => null),
    ]);

  const todayAppointments: MasterAppointment[] = (
    appointmentsRes?.appointments ?? []
  ).map((a) => ({
    id: a.id,
    clientName: a.clientId,
    serviceName: a.serviceName || a.locationName || 'Appointment',
    startIso: a.startTime?.seconds
      ? new Date(Number(a.startTime.seconds) * 1000).toISOString()
      : null,
    endIso: a.endTime?.seconds
      ? new Date(Number(a.endTime.seconds) * 1000).toISOString()
      : null,
    status: statusMap[a.status] ?? 'pending',
    isOnline: a.isOnline,
  }));

  const studentsMap = new Map<string, MasterStudent>();
  for (const a of appointmentsRes?.appointments ?? []) {
    if (a.status === AppointmentStatus.COMPLETED) {
      const id = a.clientId || a.id;
      const existing = studentsMap.get(id);
      if (existing) existing.sessionsCount += 1;
      else
        studentsMap.set(id, {
          id,
          name: a.clientId || 'Client',
          service: a.serviceName || 'Session',
          sessionsCount: 1,
        });
    }
  }
  const students = Array.from(studentsMap.values()).slice(0, 5);

  const profile = profileRes?.master;
  const servicesCount = servicesRes?.services?.length ?? 0;

  const earningsAmount = (paymentsRes?.payments ?? [])
    .filter((p) => p.status === 2)
    .reduce((sum, p) => sum + Number(p.amount?.units ?? 0), 0);

  return (
    <StudioDashboardView
      userName={user.name}
      todayIso={todayIso}
      todayAppointments={todayAppointments}
      earnings={{
        amount: earningsAmount,
        currency: paymentsRes?.payments?.[0]?.amount?.currencyCode || 'USD',
        period: 'Today',
      }}
      students={students}
      servicesCount={servicesCount}
    />
  );
}