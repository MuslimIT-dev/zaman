import { redirect } from 'next/navigation';
import { getAccessToken } from '@/lib/auth-server';
import { LOGIN_PATH } from '@/lib/auth-config';
import { notificationClient } from '@/lib/rpc';
import { NotificationStatus } from '@/gen/notification/v1/notification_pb';
import {
  NotificationsView,
  type NotificationView,
} from '@/components/client/notifications-view';

export default async function NotificationsPage() {
  const token = await getAccessToken();
  if (!token) redirect(LOGIN_PATH);

  const headers = { Authorization: `Bearer ${token}` };

  const res = await notificationClient
    .listMyNotifications({ pageSize: 50, pageToken: '' }, { headers })
    .catch(() => null);

  const list = res?.notifications ?? [];

  const statusMap: Record<NotificationStatus, NotificationView['status']> = {
    [NotificationStatus.UNSPECIFIED]: 'pending',
    [NotificationStatus.PENDING]: 'pending',
    [NotificationStatus.SENT]: 'sent',
    [NotificationStatus.FAILED]: 'failed',
    [NotificationStatus.READ]: 'read',
  };

  const notifications: NotificationView[] = list.map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    link: n.link || null,
    type: n.type,
    status: statusMap[n.status] ?? 'pending',
    createdAtIso: n.createdAt?.seconds
      ? new Date(Number(n.createdAt.seconds) * 1000).toISOString()
      : n.sentAt?.seconds
        ? new Date(Number(n.sentAt.seconds) * 1000).toISOString()
        : null,
  }));

  const unreadCount = res?.unreadCount ?? 0;

  return (
    <NotificationsView
      notifications={notifications}
      unreadCount={unreadCount}
    />
  );
}
