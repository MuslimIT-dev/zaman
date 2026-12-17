import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';

export default async function HomePage() {
  const t = await getTranslations('home');

  return (
    <div className="flex flex-col items-center justify-center py-16 sm:py-24">
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        ZAMAN
      </div>

      <h1 className="mt-6 max-w-3xl text-center text-4xl font-bold tracking-tight sm:text-5xl">
        {t('title')}
      </h1>
      <p className="mt-4 max-w-2xl text-center text-lg text-muted-foreground sm:text-xl">
        {t('subtitle')}
      </p>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          href="/masters"
          className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
        >
          {t('findMaster')}
        </Link>
        <Link
          href="/courses"
          className="rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-card-foreground transition hover:bg-muted"
        >
          {t('browseCourses')}
        </Link>
      </div>

      <div className="mt-16 grid w-full max-w-5xl grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span className="text-sm font-bold">01</span>
          </div>
          <h3 className="font-semibold text-card-foreground">{t('features.specialists')}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('features.specialistsDesc')}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <span className="text-sm font-bold">02</span>
          </div>
          <h3 className="font-semibold text-card-foreground">{t('features.courses')}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('features.coursesDesc')}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span className="text-sm font-bold">03</span>
          </div>
          <h3 className="font-semibold text-card-foreground">{t('features.forMasters')}</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {t('features.forMastersDesc')}
          </p>
        </div>
      </div>
    </div>
  );
}