import { redirect } from 'next/navigation';
import { getAccessToken, getCurrentUser } from '@/lib/auth-server';
import { isMaster } from '@/lib/types';
import { LOGIN_PATH, DEFAULT_CLIENT_HOME } from '@/lib/auth-config';
import { masterClient, locationClient } from '@/lib/rpc';
import {
    SettingsView,
    type MasterSettingsProfile,
    type MasterLocationView,
} from '@/components/master/settings-view';

export default async function StudioSettingsPage() {
    const [user, token] = await Promise.all([getCurrentUser(), getAccessToken()]);
    if (!user || !token) redirect(LOGIN_PATH);
    if (!isMaster(user)) redirect(DEFAULT_CLIENT_HOME);

    const headers = { Authorization: `Bearer ${token}` };

    const [profileRes, locationsRes] = await Promise.all([
        masterClient.getMyMasterProfile({}, { headers }).catch(() => null),
        locationClient
            .listLocations({ masterId: user.id, onlyActive: false }, { headers })
            .catch(() => null),
    ]);

    console.log('MASTER PROFILE RAW:', JSON.stringify(profileRes?.master, null, 2));
    console.log('LOCATIONS RAW:', JSON.stringify(locationsRes?.locations, null, 2));

    const m = profileRes?.master;

    const profile: MasterSettingsProfile = {
        slug: m?.slug ?? '',
        bio: m?.bio ?? '',
        specialization: m?.specialization ?? '',
        yearsOfExperience: m?.yearsOfExperience ?? 0,
        languages: (m?.languages ?? [])
            .filter((l) => l.name)
            .map((l) => ({
                name: l.name,
                proficiency: l.proficiency || 1,
            })),
        certificates: (m?.certificates ?? []).map((c) => ({
            name: c.name,
            organization: c.organization,
            year: c.year,
            fileUrl: c.fileUrl,
        })),
        isAcceptingBookings: m?.isAcceptingBookings ?? true,
        avgRating: m?.avgRating ?? 0,
        reviewsCount: m?.reviewsCount ?? 0,
    };

    const locations: MasterLocationView[] = (locationsRes?.locations ?? []).map((l) => ({
        id: l.id,
        name: l.name,
        address: l.address,
        timezone: l.timezone,
        isOnline: l.isOnline,
        meetingUrl: l.meetingUrl,
        isActive: l.isActive,
    }));

    return (
        <SettingsView
            profile={profile}
            locations={locations}
            defaultTimezone={user.timezone || 'UTC'}
        />
    );
}