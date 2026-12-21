import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { LOGIN_PATH } from '@/lib/auth-config';
import { bookingClient, catalogClient } from '@/lib/rpc';
import { AppointmentStatus } from '@/gen/booking/v1/booking_pb';
import {
  DashboardView,
  type DashboardAppointment,
  type DashboardRecommendation,
} from '@/components/client/dashboard-view';

export default async function ClientDashboardPage() {
  const [user, token] = await Promise.all([getCurrentUser(), getAccessToken()]);
  if (!user || !token) redirect(LOGIN_PATH);

  const headers = { Authorization: `Bearer ${token}` };

  const [appointmentsRes, servicesRes, categoriesRes] = await Promise.all([
    bookingClient
      .listMyAppointments(
        { statusFilter: AppointmentStatus.UNSPECIFIED, pageSize: 20 },
        { headers },
      )
      .catch(() => null),
    catalogClient
      .listDefaultServices({ categoryId: '' }, { headers })
      .catch(() => null),
    catalogClient.listCategories({}, { headers }).catch(() => null),
  ]);

  const nowSec = Date.now() / 1000;

  const appointments: DashboardAppointment[] = (appointmentsRes?.appointments ?? [])
    .filter((a) => {
      const statusOk =
        a.status === AppointmentStatus.PENDING ||
        a.status === AppointmentStatus.CONFIRMED;
      const startSec = a.startTime?.seconds ? Number(a.startTime.seconds) : 0;
      return statusOk && startSec >= nowSec;
    })
    .sort(
      (a, b) =>
        Number(a.startTime?.seconds ?? 0) - Number(b.startTime?.seconds ?? 0),
    )
    .slice(0, 4)
    .map((a) => ({
      id: a.id,
      title: a.serviceName || a.locationName || 'Appointment',
      masterName: a.masterName,
      startIso: a.startTime?.seconds
        ? new Date(Number(a.startTime.seconds) * 1000).toISOString()
        : null,
      timezone: a.timezone || user.timezone || 'UTC',
      status:
        a.status === AppointmentStatus.CONFIRMED ? 'confirmed' : 'pending',
      isOnline: a.isOnline,
    }));

  const categoryNames = new Map(
    (categoriesRes?.categories ?? []).map((c) => [c.id, c.name]),
  );

  const recommendations: DashboardRecommendation[] = (
    servicesRes?.services ?? []
  )
    .slice(0, 4)
    .map((s) => ({
      id: s.id,
      title: s.name,
      category: categoryNames.get(s.categoryId) ?? 'Service',
      price: s.price,
      durationMins: s.durationMins,
    }));

  return (
    <DashboardView
      userName={user.name}
      appointments={appointments}
      recommendations={recommendations}
      courses={[]}
    />
  );
}