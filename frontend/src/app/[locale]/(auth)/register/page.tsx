import { RegisterForm } from '@/components/auth/register-form';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { returnTo } = await searchParams;
  const t = await getTranslations('auth');

  return (
    <div>
      <h1 className="text-2xl font-bold">{t('registerTitle')}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t('registerSubtitle')}</p>

      <div className="mt-6">
        <RegisterForm returnTo={returnTo ?? ''} />
      </div>
    </div>
  );
}