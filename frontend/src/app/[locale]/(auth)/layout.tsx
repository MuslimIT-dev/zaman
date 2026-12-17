import { Link } from '@/i18n/navigation';
import { ZamanLogo } from '@/components/brand/zaman-logo';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6">
      <Link href="/" className="mb-6">
        <ZamanLogo />
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xl sm:p-8">
        {children}
      </div>
    </div>
  );
}