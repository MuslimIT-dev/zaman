'use server';

import { revalidatePath } from 'next/cache';
import { notificationClient } from '@/lib/rpc';
import { getAccessToken } from '@/lib/auth-server';

export type NotificationActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function markNotificationAsReadAction(
  id: string,
): Promise<NotificationActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await notificationClient.markAsRead(
      { id },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/app/notifications');
    revalidatePath('/[locale]/app');
    return { ok: true };
  } catch {
    return { ok: false, error: 'unknown' };
  }
}

export async function markAllNotificationsAsReadAction(): Promise<NotificationActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await notificationClient.markAllAsRead(
      {},
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/app/notifications');
    revalidatePath('/[locale]/app');
    return { ok: true };
  } catch {
    return { ok: false, error: 'unknown' };
  }
}

export async function deleteNotificationAction(
  id: string,
): Promise<NotificationActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await notificationClient.deleteNotification(
      { id },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    revalidatePath('/[locale]/app/notifications');
    revalidatePath('/[locale]/app');
    return { ok: true };
  } catch {
    return { ok: false, error: 'unknown' };
  }
}