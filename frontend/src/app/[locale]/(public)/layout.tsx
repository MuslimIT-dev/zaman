import { Link } from '@/i18n/navigation';
import { UserMenu } from '@/components/auth/user-menu';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { ThemeSwitcher } from '@/components/layout/theme-switcher';
import { ZamanLogoLink } from '@/components/brand/zaman-logo';
import { getTranslations } from 'next-intl/server';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations('nav');

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <ZamanLogoLink />

          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/masters"
              className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              {t('masters')}
            </Link>
            <Link
              href="/courses"
              className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              {t('courses')}
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeSwitcher />
            <LocaleSwitcher />
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © 2026 ZAMAN
      </footer>
    </div>
  );
}