import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function RootNotFound() {
  const t = await getTranslations('notFound');

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#0b1116] text-[#f1f5f9]">
        <div className="text-center">
          <p className="text-6xl font-bold text-[#14b8a6]">404</p>
          <h1 className="mt-4 text-xl font-semibold">{t('title')}</h1>
          <p className="mt-2 text-sm text-[#94a3b8]">
            {t('description')}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-[#14b8a6] px-5 py-2.5 text-sm font-semibold text-[#042f2e]"
          >
            {t('goHome')}
          </Link>
        </div>
      </body>
    </html>
  );
}