import { Link } from '@/i18n/navigation';
import { ZamanLogo } from '@/components/brand/zaman-logo';
import { getTranslations } from 'next-intl/server';

export default async function LocaleNotFound() {
  const t = await getTranslations('notFound');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground">
      <Link href="/" className="mb-8">
        <ZamanLogo />
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-xl">
        <p className="text-6xl font-bold tracking-tight text-primary">404</p>
        <h1 className="mt-4 text-xl font-semibold text-card-foreground">
          {t('title')}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('description')}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            {t('goHome')}
          </Link>
          <Link
            href="/masters"
            className="rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            {t('findMaster')}
          </Link>
        </div>
      </div>
    </div>
  );
}