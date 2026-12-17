import { LoginForm } from '@/components/auth/login-form';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { returnTo } = await searchParams;
  const t = await getTranslations('auth');

  return (
    <div>
      <h1 className="text-2xl font-bold">{t('loginTitle')}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t('loginSubtitle')}</p>

      <div className="mt-6">
        <LoginForm returnTo={returnTo ?? ''} />
      </div>
    </div>
  );
}