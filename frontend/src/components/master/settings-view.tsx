'use client';

import { useTransition, useState, useEffect } from 'react';
import { Link } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
    createLocationAction,
    deleteLocationAction,
    updateLocationAction,
    updateMasterProfileAction,
    updateMasterSlugAction,
} from '@/app/actions/master';
import { SettingsIcon, PlusIcon, UsersIcon } from './icons';

export type MasterLanguage = {
    name: string;
    proficiency: number;
};

export type MasterCertificate = {
    name: string;
    organization: string;
    year: number;
    fileUrl: string;
};

export type MasterSettingsProfile = {
    slug: string;
    bio: string;
    specialization: string;
    yearsOfExperience: number;
    languages: MasterLanguage[];
    certificates: MasterCertificate[];
    isAcceptingBookings: boolean;
    avgRating: number;
    reviewsCount: number;
};

export type MasterLocationView = {
    id: string;
    name: string;
    address: string;
    timezone: string;
    isOnline: boolean;
    meetingUrl: string;
    isActive: boolean;
};

const rawTimezones =
    typeof Intl !== 'undefined' &&
        typeof (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf === 'function'
        ? (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone')
        : ['Asia/Dushanbe', 'Europe/Moscow', 'America/New_York'];

const timezones = Array.from(new Set(['UTC', ...rawTimezones])).sort((a, b) =>
    a.localeCompare(b),
);

export function SettingsView({
    profile,
    locations,
    defaultTimezone,
}: {
    profile: MasterSettingsProfile;
    locations: MasterLocationView[];
    defaultTimezone: string;
}) {
    const t = useTranslations('masterSettings');
    const router = useRouter();

    const proficiencyOptions = [
        { value: 1, label: t('proficiency_beginner') },
        { value: 2, label: t('proficiency_intermediate') },
        { value: 3, label: t('proficiency_advanced') },
    ];

    const [languages, setLanguages] = useState<MasterLanguage[]>(
        profile.languages.length > 0
            ? profile.languages
            : [{ name: '', proficiency: 2 }],
    );
    const [certificates, setCertificates] = useState<MasterCertificate[]>(
        profile.certificates.length > 0
            ? profile.certificates
            : [{ name: '', organization: '', year: new Date().getFullYear(), fileUrl: '' }],
    );

    const [pending, startTransition] = useTransition();
    const [profileSaved, setProfileSaved] = useState(false);
    const [slugSaved, setSlugSaved] = useState(false);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [slugError, setSlugError] = useState<string | null>(null);
    const [showNewLocation, setShowNewLocation] = useState(false);
    const [createLocationError, setCreateLocationError] = useState<string | null>(null);
    const [updateLocationError, setUpdateLocationError] = useState<{
        id: string;
        error: string;
    } | null>(null);

    useEffect(() => {
        setLanguages(
            profile.languages.length > 0
                ? profile.languages
                : [{ name: '', proficiency: 2 }],
        );
    }, [profile.languages]);

    useEffect(() => {
        setCertificates(
            profile.certificates.length > 0
                ? profile.certificates
                : [{ name: '', organization: '', year: new Date().getFullYear(), fileUrl: '' }],
        );
    }, [profile.certificates]);

    const currentTz = defaultTimezone || 'UTC';
    const tzOptions = timezones.includes(currentTz)
        ? timezones
        : [currentTz, ...timezones];

    const handleProfile = (formData: FormData) => {
        setProfileError(null);
        setProfileSaved(false);
        startTransition(async () => {
            const res = await updateMasterProfileAction(formData);
            if (res.ok) {
                setProfileSaved(true);
                router.refresh();
            } else {
                setProfileError(res.error);
            }
        });
    };

    const handleSlug = (formData: FormData) => {
        setSlugError(null);
        setSlugSaved(false);
        startTransition(async () => {
            const res = await updateMasterSlugAction(formData);
            if (res.ok) {
                setSlugSaved(true);
                router.refresh();
            } else {
                setSlugError(res.error);
            }
        });
    };

    const handleCreateLocation = (formData: FormData) => {
        setCreateLocationError(null);
        startTransition(async () => {
            const res = await createLocationAction(formData);
            if (res.ok) {
                setShowNewLocation(false);
                setCreateLocationError(null);
                router.refresh();
            } else {
                setCreateLocationError(res.error);
            }
        });
    };

    const handleUpdateLocation = (formData: FormData) => {
        const id = String(formData.get('id') ?? '');
        setUpdateLocationError(null);
        startTransition(async () => {
            const res = await updateLocationAction(formData);
            if (res.ok) {
                setUpdateLocationError(null);
                router.refresh();
            } else {
                setUpdateLocationError({ id, error: res.error });
            }
        });
    };

    const handleDeleteLocation = (id: string) => {
        setUpdateLocationError(null);
        startTransition(async () => {
            const res = await deleteLocationAction(id);
            if (!res.ok) {
                setUpdateLocationError({ id, error: res.error });
            } else {
                router.refresh();
            }
        });
    };

    const profileErrorText = (code: string) => {
        if (code === 'unauthorized') return t('errors.unauthorized');
        if (code === 'invalid_cert_url') return t('errors.invalidCertUrl');
        return t('errors.unknown');
    };

    const slugErrorText = (code: string) => {
        if (code === 'unauthorized') return t('errors.unauthorized');
        if (code === 'slug_required') return t('errors.slugRequired');
        if (code === 'slug_taken') return t('errors.slugTaken');
        return t('errors.unknown');
    };

    const locationErrorText = (code: string) => {
        if (code === 'unauthorized') return t('errors.unauthorized');
        if (code === 'name_required') return t('errors.nameRequired');
        if (code === 'meeting_url_required') return t('errors.meetingUrlRequired');
        return t('errors.unknown');
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {t('title')}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">{t('subtitle')}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-xs text-muted-foreground">{t('rating')}</p>
                    <p className="mt-1 text-xl font-bold">
                        {profile.avgRating ? profile.avgRating.toFixed(1) : '—'}
                    </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-xs text-muted-foreground">{t('reviews')}</p>
                    <p className="mt-1 text-xl font-bold">{profile.reviewsCount}</p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-xs text-muted-foreground">{t('experienceShort')}</p>
                    <p className="mt-1 text-xl font-bold">
                        {profile.yearsOfExperience}
                        <span className="ml-1 text-sm font-medium text-muted-foreground">
                            {t('yearsShort')}
                        </span>
                    </p>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-xs text-muted-foreground">{t('status')}</p>
                    <p className="mt-1 text-sm font-semibold">
                        {profile.isAcceptingBookings ? t('accepting') : t('notAccepting')}
                    </p>
                </div>
            </div>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <h2 className="mb-4 flex items-center gap-2 text-base font-semibold">
                    <SettingsIcon className="h-5 w-5 text-primary" />
                    {t('profileSection')}
                </h2>

                <form action={handleProfile} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="specialization" className="block text-sm font-medium">
                                {t('specialization')}
                            </label>
                            <input
                                id="specialization"
                                name="specialization"
                                type="text"
                                defaultValue={profile.specialization}
                                placeholder={t('specializationPlaceholder')}
                                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>

                        <div>
                            <label htmlFor="yearsOfExperience" className="block text-sm font-medium">
                                {t('yearsOfExperience')}
                            </label>
                            <input
                                id="yearsOfExperience"
                                name="yearsOfExperience"
                                type="number"
                                min={0}
                                max={80}
                                defaultValue={profile.yearsOfExperience}
                                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <div className="mb-2 flex items-center justify-between">
                                <label className="block text-sm font-medium">{t('languages')}</label>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setLanguages((prev) => [...prev, { name: '', proficiency: 2 }])
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-muted"
                                >
                                    <PlusIcon className="h-3.5 w-3.5" />
                                    {t('addLanguage')}
                                </button>
                            </div>

                            <div className="space-y-2">
                                {languages.map((lang, idx) => (
                                    <div key={idx} className="flex items-center gap-2">
                                        <input
                                            name="languageName"
                                            value={lang.name}
                                            onChange={(e) => {
                                                const v = e.target.value;
                                                setLanguages((prev) =>
                                                    prev.map((l, i) =>
                                                        i === idx ? { ...l, name: v } : l,
                                                    ),
                                                );
                                            }}
                                            placeholder={t('languagePlaceholder')}
                                            className="flex-1 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        />
                                        <select
                                            name="languageProficiency"
                                            value={lang.proficiency}
                                            onChange={(e) => {
                                                const v = Number(e.target.value);
                                                setLanguages((prev) =>
                                                    prev.map((l, i) =>
                                                        i === idx ? { ...l, proficiency: v } : l,
                                                    ),
                                                );
                                            }}
                                            className="w-40 rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                        >
                                            {proficiencyOptions.map((o) => (
                                                <option key={o.value} value={o.value}>
                                                    {o.label}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setLanguages((prev) => prev.filter((_, i) => i !== idx))
                                            }
                                            disabled={languages.length === 1}
                                            aria-label={t('removeLanguage')}
                                            className="rounded-xl border border-border px-2.5 py-2.5 text-sm text-muted-foreground transition hover:border-danger hover:text-danger disabled:opacity-40"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-1 text-xs text-muted-foreground">{t('languagesHint')}</p>
                        </div>

                        <div className="sm:col-span-2">
                            <div className="mb-2 flex items-center justify-between">
                                <label className="block text-sm font-medium">{t('certificates')}</label>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCertificates((prev) => [
                                            ...prev,
                                            {
                                                name: '',
                                                organization: '',
                                                year: new Date().getFullYear(),
                                                fileUrl: '',
                                            },
                                        ])
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition hover:bg-muted"
                                >
                                    <PlusIcon className="h-3.5 w-3.5" />
                                    {t('addCertificate')}
                                </button>
                            </div>

                            <div className="space-y-3">
                                {certificates.map((c, idx) => (
                                    <div key={idx} className="rounded-xl border border-border bg-background p-3">
                                        <div className="grid gap-2 sm:grid-cols-2">
                                            <input
                                                name="certName"
                                                value={c.name}
                                                onChange={(e) =>
                                                    setCertificates((prev) =>
                                                        prev.map((x, i) =>
                                                            i === idx ? { ...x, name: e.target.value } : x,
                                                        ),
                                                    )
                                                }
                                                placeholder={t('certName')}
                                                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                            />
                                            <input
                                                name="certOrganization"
                                                value={c.organization}
                                                onChange={(e) =>
                                                    setCertificates((prev) =>
                                                        prev.map((x, i) =>
                                                            i === idx ? { ...x, organization: e.target.value } : x,
                                                        ),
                                                    )
                                                }
                                                placeholder={t('certOrganization')}
                                                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                            />
                                            <input
                                                name="certYear"
                                                type="number"
                                                value={c.year}
                                                onChange={(e) =>
                                                    setCertificates((prev) =>
                                                        prev.map((x, i) =>
                                                            i === idx ? { ...x, year: Number(e.target.value) } : x,
                                                        ),
                                                    )
                                                }
                                                placeholder={t('certYear')}
                                                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                            />
                                            <input
                                                name="certUrl"
                                                type="url"
                                                value={c.fileUrl}
                                                onChange={(e) =>
                                                    setCertificates((prev) =>
                                                        prev.map((x, i) =>
                                                            i === idx ? { ...x, fileUrl: e.target.value } : x,
                                                        ),
                                                    )
                                                }
                                                placeholder="https://..."
                                                pattern="https?://.+"
                                                title={t('certUrlHint')}
                                                className="rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                            />
                                        </div>
                                        <div className="mt-2 flex justify-end">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setCertificates((prev) => prev.filter((_, i) => i !== idx))
                                                }
                                                disabled={certificates.length === 1}
                                                className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted-foreground transition hover:border-danger hover:text-danger disabled:opacity-40"
                                            >
                                                {t('removeCertificate')}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label htmlFor="bio" className="block text-sm font-medium">
                                {t('bio')}
                            </label>
                            <textarea
                                id="bio"
                                name="bio"
                                rows={4}
                                defaultValue={profile.bio}
                                placeholder={t('bioPlaceholder')}
                                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                    </div>

                    {profileError && (
                        <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                            {profileErrorText(profileError)}
                        </p>
                    )}

                    <div className="flex items-center justify-between gap-3">
                        {profileSaved && (
                            <span className="text-sm text-success">{t('saved')}</span>
                        )}
                        <button
                            type="submit"
                            disabled={pending}
                            className="ml-auto rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-60"
                        >
                            {pending ? t('saving') : t('save')}
                        </button>
                    </div>
                </form>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <h2 className="mb-1 text-base font-semibold">{t('slugSection')}</h2>
                <p className="mb-4 text-xs text-muted-foreground">{t('slugHint')}</p>

                <form action={handleSlug} className="space-y-3">
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="flex flex-1 items-center overflow-hidden rounded-xl border border-border bg-background">
                            <span className="border-r border-border px-3 py-2.5 text-xs text-muted-foreground">
                                /masters/
                            </span>
                            <input
                                name="slug"
                                type="text"
                                defaultValue={profile.slug}
                                required
                                pattern="[a-z0-9-]+"
                                className="w-full px-3 py-2.5 text-sm text-foreground focus:outline-none"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={pending}
                            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-60"
                        >
                            {t('updateSlug')}
                        </button>
                    </div>

                    {slugError && (
                        <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
                            {slugErrorText(slugError)}
                        </p>
                    )}
                    {slugSaved && <p className="text-sm text-success">{t('slugSaved')}</p>}
                </form>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-base font-semibold">{t('locationsSection')}</h2>
                    <button
                        type="button"
                        onClick={() => {
                            setShowNewLocation((v) => !v);
                            setCreateLocationError(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted"
                    >
                        <PlusIcon className="h-4 w-4" />
                        {t('addLocation')}
                    </button>
                </div>

                {showNewLocation && (
                    <form
                        action={handleCreateLocation}
                        className="mb-4 rounded-xl border border-border bg-background p-4"
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label className="block text-xs font-medium">{t('locationName')}</label>
                                <input
                                    name="name"
                                    required
                                    className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium">{t('address')}</label>
                                <input
                                    name="address"
                                    className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium">{t('timezone')}</label>
                                <select
                                    name="timezone"
                                    defaultValue={currentTz}
                                    className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    {tzOptions.map((tz) => (
                                        <option key={tz} value={tz}>
                                            {tz}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex items-center gap-3 pt-5">
                                <label className="inline-flex items-center gap-2 text-xs font-medium">
                                    <input type="checkbox" name="isOnline" className="accent-primary" />
                                    {t('online')}
                                </label>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs font-medium">{t('meetingUrl')}</label>
                                <input
                                    name="meetingUrl"
                                    type="url"
                                    placeholder="https://..."
                                    className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>

                        {createLocationError && (
                            <p className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                                {locationErrorText(createLocationError)}
                            </p>
                        )}

                        <div className="mt-3 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowNewLocation(false);
                                    setCreateLocationError(null);
                                }}
                                className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                            >
                                {t('cancel')}
                            </button>
                            <button
                                type="submit"
                                disabled={pending}
                                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-50"
                            >
                                {t('create')}
                            </button>
                        </div>
                    </form>
                )}

                {locations.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border bg-background p-6 text-center text-sm text-muted-foreground">
                        {t('noLocations')}
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {locations.map((loc) => (
                            <li key={loc.id} className="rounded-xl border border-border bg-background p-4">
                                <form action={handleUpdateLocation} className="space-y-3">
                                    <input type="hidden" name="id" value={loc.id} />

                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div>
                                                    <label className="block text-xs font-medium">
                                                        {t('locationName')}
                                                    </label>
                                                    <input
                                                        name="name"
                                                        defaultValue={loc.name}
                                                        required
                                                        className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium">
                                                        {t('address')}
                                                    </label>
                                                    <input
                                                        name="address"
                                                        defaultValue={loc.address}
                                                        className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium">
                                                        {t('timezone')}
                                                    </label>
                                                    <select
                                                        name="timezone"
                                                        defaultValue={
                                                            tzOptions.includes(loc.timezone)
                                                                ? loc.timezone
                                                                : currentTz
                                                        }
                                                        className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                                    >
                                                        {tzOptions.map((tz) => (
                                                            <option key={tz} value={tz}>
                                                                {tz}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="flex items-center gap-4 pt-5">
                                                    <label className="inline-flex items-center gap-2 text-xs font-medium">
                                                        <input
                                                            type="checkbox"
                                                            name="isOnline"
                                                            defaultChecked={loc.isOnline}
                                                            className="accent-primary"
                                                        />
                                                        {t('online')}
                                                    </label>
                                                    <label className="inline-flex items-center gap-2 text-xs font-medium">
                                                        <input
                                                            type="checkbox"
                                                            name="isActive"
                                                            defaultChecked={loc.isActive}
                                                            className="accent-primary"
                                                        />
                                                        {t('active')}
                                                    </label>
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label className="block text-xs font-medium">
                                                        {t('meetingUrl')}
                                                    </label>
                                                    <input
                                                        name="meetingUrl"
                                                        type="url"
                                                        defaultValue={loc.meetingUrl}
                                                        placeholder="https://..."
                                                        className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {updateLocationError && updateLocationError.id === loc.id && (
                                        <p className="mt-3 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
                                            {locationErrorText(updateLocationError.error)}
                                        </p>
                                    )}

                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteLocation(loc.id)}
                                            disabled={pending}
                                            className="rounded-lg border border-danger/40 px-3 py-1.5 text-xs font-medium text-danger transition hover:bg-danger/10 disabled:opacity-50"
                                        >
                                            {t('delete')}
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={pending}
                                            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-50"
                                        >
                                            {t('saveLocation')}
                                        </button>
                                    </div>
                                </form>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <h2 className="mb-1 text-base font-semibold">{t('accountSection')}</h2>
                <p className="mb-4 text-xs text-muted-foreground">{t('accountHint')}</p>
                <Link
                    href="/app/profile"
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
                >
                    <UsersIcon className="h-4 w-4" />
                    {t('openAccountProfile')}
                </Link>
            </section>
        </div>
    );
}