import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { LOGIN_PATH } from '@/lib/auth-config';
import { bookingClient } from '@/lib/rpc';
import {
  AppointmentStatus,
  PaymentStatus,
} from '@/gen/booking/v1/booking_pb';
import {
  AppointmentsView,
  type AppointmentView,
} from '@/components/client/appointments-view';

const statusMap: Record<
  AppointmentStatus,
  AppointmentView['status']
> = {
  [AppointmentStatus.UNSPECIFIED]: 'pending',
  [AppointmentStatus.PENDING]: 'pending',
  [AppointmentStatus.CONFIRMED]: 'confirmed',
  [AppointmentStatus.CANCELLED_BY_CLIENT]: 'cancelled_by_client',
  [AppointmentStatus.CANCELLED_BY_MASTER]: 'cancelled_by_master',
  [AppointmentStatus.COMPLETED]: 'completed',
  [AppointmentStatus.NO_SHOW]: 'no_show',
};

const paymentMap: Record<
  PaymentStatus,
  AppointmentView['paymentStatus']
> = {
  [PaymentStatus.UNSPECIFIED]: 'unspecified',
  [PaymentStatus.PENDING]: 'pending',
  [PaymentStatus.PAID]: 'paid',
  [PaymentStatus.REFUNDED]: 'refunded',
  [PaymentStatus.FAILED]: 'failed',
};

export default async function AppointmentsPage() {
  const [token, user] = await Promise.all([
    getAccessToken(),
    getCurrentUser(),
  ]);
  if (!token || !user) redirect(LOGIN_PATH);

  const res = await bookingClient
    .listMyAppointments(
      { statusFilter: AppointmentStatus.UNSPECIFIED, pageSize: 100, pageToken: '' },
      { headers: { Authorization: `Bearer ${token}` } },
    )
    .catch(() => null);

  const appointments: AppointmentView[] = (res?.appointments ?? [])
    .map((a) => ({
      id: a.id,
      title: a.serviceName || a.locationName || 'Appointment',
      masterName: a.masterName,
      locationName: a.locationName,
      address: a.address,
      startIso: a.startTime?.seconds
        ? new Date(Number(a.startTime.seconds) * 1000).toISOString()
        : null,
      endIso: a.endTime?.seconds
        ? new Date(Number(a.endTime.seconds) * 1000).toISOString()
        : null,
      timezone: a.timezone || user.timezone || 'UTC',
      status: statusMap[a.status] ?? 'pending',
      paymentStatus: paymentMap[a.paymentStatus] ?? 'unspecified',
      price: a.price?.units ? Number(a.price.units) : 0,
      currency: a.price?.currencyCode || 'USD',
      isOnline: a.isOnline,
      meetingUrl: a.meetingUrl || null,
      cancelReason: a.cancelReason || null,
    }))
    .sort((x, y) => {
      const xs = x.startIso ? new Date(x.startIso).getTime() : 0;
      const ys = y.startIso ? new Date(y.startIso).getTime() : 0;
      return ys - xs;
    });

  return <AppointmentsView appointments={appointments} />;
}