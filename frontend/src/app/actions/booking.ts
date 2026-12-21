'use server';

import { revalidatePath } from 'next/cache';
import { bookingClient } from '@/lib/rpc';
import { getAccessToken } from '@/lib/auth-server';

export type BookingActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function cancelAppointmentAction(
  appointmentId: string,
  reason: string,
): Promise<BookingActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await bookingClient.cancelAppointment(
      { id: appointmentId, reason },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/app/appointments');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: mapError(e) };
  }
}

export async function rescheduleAppointmentAction(input: {
  id: string;
  locationId: string;
  newStartIso: string;
  timezone: string;
}): Promise<BookingActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  const start = new Date(input.newStartIso);
  if (Number.isNaN(start.getTime())) {
    return { ok: false, error: 'invalid_date' };
  }
  const seconds = BigInt(Math.floor(start.getTime() / 1000));

  try {
    await bookingClient.rescheduleAppointment(
      {
        id: input.id,
        locationId: input.locationId,
        newStartTime: { seconds, nanos: 0 },
        timezone: input.timezone,
      },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/app/appointments');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: mapError(e) };
  }
}

export async function confirmAppointmentAction(
  appointmentId: string,
): Promise<BookingActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await bookingClient.confirmAppointment(
      { id: appointmentId },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/studio');
    revalidatePath('/[locale]/studio/appointments');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: mapError(e) };
  }
}

export async function completeAppointmentAction(
  appointmentId: string,
  masterNotes: string,
): Promise<BookingActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await bookingClient.completeAppointment(
      { id: appointmentId, masterNotes },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/studio');
    revalidatePath('/[locale]/studio/appointments');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: mapError(e) };
  }
}

export async function markNoShowAction(
  appointmentId: string,
): Promise<BookingActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await bookingClient.markNoShow(
      { id: appointmentId },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/studio');
    revalidatePath('/[locale]/studio/appointments');
    return { ok: true };
  } catch (e) {
    return { ok: false, error: mapError(e) };
  }
}

function mapError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (msg.includes('not found')) return 'not_found';
  if (msg.includes('permission') || msg.includes('forbidden')) return 'forbidden';
  if (msg.includes('already cancelled')) return 'already_cancelled';
  if (msg.includes('cannot cancel')) return 'cannot_cancel';
  return 'unknown';
}