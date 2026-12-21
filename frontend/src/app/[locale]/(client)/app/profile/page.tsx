import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { LOGIN_PATH } from '@/lib/auth-config';
import { authClient } from '@/lib/rpc';
import { ProfileView } from '@/components/client/profile-view';
import type { SessionView } from '@/app/actions/profile';

export default async function ProfilePage() {
  const [token, user] = await Promise.all([
    getAccessToken(),
    getCurrentUser(),
  ]);
  if (!token || !user) redirect(LOGIN_PATH);

  const res = await authClient
    .listSessions({}, { headers: { Authorization: `Bearer ${token}` } })
    .catch(() => null);

  const sessions: SessionView[] = (res?.sessions ?? []).map((s) => ({
    id: s.id,
    userAgent: s.userAgent,
    ipAddress: s.ipAddress,
    createdAtIso: s.createdAt?.seconds
      ? new Date(Number(s.createdAt.seconds) * 1000).toISOString()
      : null,
    expiresAtIso: s.expiresAt?.seconds
      ? new Date(Number(s.expiresAt.seconds) * 1000).toISOString()
      : null,
    isCurrent: s.isCurrent,
  }));

  return (
    <ProfileView
      user={{
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        timezone: user.timezone,
        emailVerified: user.emailVerified,
        roles: user.roles,
      }}
      sessions={sessions}
    />
  );
}