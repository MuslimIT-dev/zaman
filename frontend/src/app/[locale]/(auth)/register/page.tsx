import { RegisterForm } from '@/components/auth/register-form';
import { Link } from '@/i18n/navigation';

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string }>;
}) {
  const { returnTo } = await searchParams;
  return (
    <div className="mx-auto max-w-md p-6">
      <h1 className="mb-6 text-2xl font-bold">Регистрация</h1>
      <RegisterForm returnTo={returnTo ?? ''} />
      <p className="mt-4 text-sm text-gray-600">
        Уже есть аккаунт?{' '}
        <Link href="/login" className="text-blue-600 hover:underline">
          Войти
        </Link>
      </p>
    </div>
  );
}