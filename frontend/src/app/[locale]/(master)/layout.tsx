import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { isMaster } from '@/lib/types';
import { LOGIN_PATH, DEFAULT_CLIENT_HOME } from '@/lib/auth-config';
import { notificationClient } from '@/lib/rpc';
import { MasterShell } from '@/components/master/master-shell';

export default async function MasterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, token] = await Promise.all([getCurrentUser(), getAccessToken()]);
  if (!user || !token) redirect(LOGIN_PATH);
  if (!isMaster(user)) redirect(DEFAULT_CLIENT_HOME);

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
    <MasterShell unreadNotifications={unread}>{children}</MasterShell>
  );
}