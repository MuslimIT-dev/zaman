'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { userClient, authClient } from '@/lib/rpc';
import { getAccessToken } from '@/lib/auth-server';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  LOGIN_PATH,
} from '@/lib/auth-config';

export type ProfileActionResult =
  | { ok: true }
  | { ok: false; error: string };

export async function updateProfileAction(formData: FormData): Promise<ProfileActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  const name = String(formData.get('name') ?? '').trim();
  const timezone = String(formData.get('timezone') ?? '').trim() || 'UTC';
  const avatarUrl = String(formData.get('avatarUrl') ?? '').trim();

  if (!name) return { ok: false, error: 'name_required' };

  try {
    await userClient.updateUser(
      { name, timezone, avatarUrl },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[updateProfileAction]', e);
    return { ok: false, error: 'unknown' };
  }

  try {
    revalidatePath('/[locale]/app/profile');
    revalidatePath('/[locale]/app');
  } catch {}

  return { ok: true };
}

export async function changePasswordAction(
  _prev: ProfileActionResult | null,
  formData: FormData,
): Promise<ProfileActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  const currentPassword = String(formData.get('currentPassword') ?? '');
  const newPassword = String(formData.get('newPassword') ?? '');
  const confirmPassword = String(formData.get('confirmPassword') ?? '');

  if (!currentPassword || !newPassword) return { ok: false, error: 'fill_all' };
  if (newPassword !== confirmPassword) return { ok: false, error: 'passwords_mismatch' };
  if (newPassword.length < 8) return { ok: false, error: 'weak_password' };

  try {
    await authClient.changePassword(
      { currentPassword, newPassword },
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes('invalid credentials') || msg.includes('wrong password')) {
      return { ok: false, error: 'wrong_current_password' };
    }
    if (msg.includes('password is too weak')) return { ok: false, error: 'weak_password' };
    if (msg.includes('password has been exposed')) return { ok: false, error: 'exposed_password' };
    console.error('[changePasswordAction]', e);
    return { ok: false, error: 'unknown' };
  }
}

export async function logoutAllAndRedirectAction(): Promise<void> {
  const token = await getAccessToken();

  if (token) {
    try {
      await authClient.logoutAll(
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (e) {
      console.error('[logoutAllAndRedirectAction]', e);
    }
  }

  const c = await cookies();
  c.delete(ACCESS_COOKIE);
  c.delete(REFRESH_COOKIE);

  redirect(LOGIN_PATH);
}

export type SessionView = {
  id: string;
  userAgent: string;
  ipAddress: string;
  createdAtIso: string | null;
  expiresAtIso: string | null;
  isCurrent: boolean;
};

export async function listSessionsAction(): Promise<
  { ok: true; sessions: SessionView[] } | { ok: false; error: string }
> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    const res = await authClient.listSessions(
      {},
      { headers: { Authorization: `Bearer ${token}` } },
    );
    const sessions: SessionView[] = (res.sessions ?? []).map((s) => ({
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
    return { ok: true, sessions };
  } catch (e) {
    console.error('[listSessionsAction]', e);
    return { ok: false, error: 'unknown' };
  }
}