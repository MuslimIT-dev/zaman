'use server';

import { revalidatePath } from 'next/cache';
import { masterClient, locationClient } from '@/lib/rpc';
import { getAccessToken } from '@/lib/auth-server';

export type MasterActionResult =
  | { ok: true }
  | { ok: false; error: string };

function revalidateStudio() {
  try {
    revalidatePath('/', 'layout');
  } catch { }
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function updateMasterProfileAction(
  formData: FormData,
): Promise<MasterActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  const bio = String(formData.get('bio') ?? '').trim();
  const specialization = String(formData.get('specialization') ?? '').trim();
  const yearsRaw = Number(formData.get('yearsOfExperience') ?? 0);
  const yearsOfExperience =
    Number.isFinite(yearsRaw) && yearsRaw >= 0 ? Math.floor(yearsRaw) : 0;

  const names = formData.getAll('languageName').map((v) => String(v).trim());
  const levels = formData.getAll('languageProficiency').map((v) => Number(v));

  const languages = names
    .map((name, i) => ({
      name,
      proficiency: Number.isFinite(levels[i]) && levels[i] >= 1 && levels[i] <= 3
        ? levels[i]
        : 1,
    }))
    .filter((l) => l.name.length > 0);

  const certNames = formData.getAll('certName').map((v) => String(v).trim());
  const certOrgs = formData.getAll('certOrganization').map((v) => String(v).trim());
  const certYears = formData.getAll('certYear').map((v) => Number(v));
  const certUrls = formData.getAll('certUrl').map((v) => String(v).trim());

  const certificates = certNames
    .map((name, i) => ({
      name,
      organization: certOrgs[i] ?? '',
      year: Number.isFinite(certYears[i]) ? certYears[i] : 0,
      fileUrl: certUrls[i] ?? '',
    }))
    .filter((c) => c.name.length > 0);

  for (const c of certificates) {
    if (c.fileUrl && !isValidHttpUrl(c.fileUrl)) {
      return { ok: false, error: 'invalid_cert_url' };
    }
  }

  try {
    console.log('SENDING UPDATE MASTER:', {
      bio,
      specialization,
      yearsOfExperience,
      languages,
      certificates,
    });
    await masterClient.updateMaster(
      { bio, specialization, yearsOfExperience, languages, certificates },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[updateMasterProfileAction]', e);
    return { ok: false, error: 'unknown' };
  }

  revalidateStudio();
  return { ok: true };
}

export async function updateMasterSlugAction(
  formData: FormData,
): Promise<MasterActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  const slug = String(formData.get('slug') ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!slug) return { ok: false, error: 'slug_required' };

  try {
    await masterClient.updateSlug(
      { slug },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes('already taken') || msg.includes('already exists')) {
      return { ok: false, error: 'slug_taken' };
    }
    console.error('[updateMasterSlugAction]', e);
    return { ok: false, error: 'unknown' };
  }

  revalidateStudio();
  return { ok: true };
}

export async function createLocationAction(
  formData: FormData,
): Promise<MasterActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  const name = String(formData.get('name') ?? '').trim();
  const address = String(formData.get('address') ?? '').trim();
  const timezone = String(formData.get('timezone') ?? '').trim() || 'UTC';
  const isOnline = formData.get('isOnline') === 'on';
  const meetingUrl = String(formData.get('meetingUrl') ?? '').trim();

  if (!name) return { ok: false, error: 'name_required' };
  if (isOnline && !meetingUrl) {
    return { ok: false, error: 'meeting_url_required' };
  }

  try {
    await locationClient.createLocation(
      { name, address, timezone, isOnline, meetingUrl },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[createLocationAction]', e);
    return { ok: false, error: 'unknown' };
  }

  revalidateStudio();
  return { ok: true };
}

export async function updateLocationAction(
  formData: FormData,
): Promise<MasterActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  const id = String(formData.get('id') ?? '').trim();
  const name = String(formData.get('name') ?? '').trim();
  const address = String(formData.get('address') ?? '').trim();
  const timezone = String(formData.get('timezone') ?? '').trim() || 'UTC';
  const isOnline = formData.get('isOnline') === 'on';
  const meetingUrl = String(formData.get('meetingUrl') ?? '').trim();
  const isActive = formData.get('isActive') === 'on';

  if (!id || !name) return { ok: false, error: 'name_required' };
  if (isOnline && !meetingUrl) {
    return { ok: false, error: 'meeting_url_required' };
  }

  try {
    await locationClient.updateLocation(
      { id, name, address, timezone, isOnline, meetingUrl, isActive },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[updateLocationAction]', e);
    return { ok: false, error: 'unknown' };
  }

  revalidateStudio();
  return { ok: true };
}

export async function deleteLocationAction(
  id: string,
): Promise<MasterActionResult> {
  const token = await getAccessToken();
  if (!token) return { ok: false, error: 'unauthorized' };

  try {
    await locationClient.deleteLocation(
      { id },
      { headers: { Authorization: `Bearer ${token}` } },
    );
  } catch (e) {
    console.error('[deleteLocationAction]', e);
    return { ok: false, error: 'unknown' };
  }

  revalidateStudio();
  return { ok: true };
}