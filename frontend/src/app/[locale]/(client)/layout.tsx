import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { LOGIN_PATH } from '@/lib/auth-config';
import { notificationClient } from '@/lib/rpc';
import { ClientShell } from '@/components/client/client-shell';

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, token] = await Promise.all([getCurrentUser(), getAccessToken()]);
  if (!user || !token) redirect(LOGIN_PATH);

  let unread = 0;
  try {
    const res = await notificationClient.getUnreadCount(
      {},
      { headers: { Authorization: `Bearer ${token}` } },
    );
    unread = res.count ?? 0;
  } catch {
    unread = 0;
  }

  return (
    <ClientShell unreadNotifications={unread}>{children}</ClientShell>
  );
}