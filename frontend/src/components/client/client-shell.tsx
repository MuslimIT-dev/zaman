'use client';

import { Link, usePathname } from '@/i18n/navigation';
import { useAuth } from '@/providers/auth-provider';
import { logoutAction } from '@/app/actions/auth';
import { ThemeSwitcher } from '@/components/layout/theme-switcher';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { ZamanLogo } from '@/components/brand/zaman-logo';
import { useTranslations } from 'next-intl';
import { isMaster } from '@/lib/types';
import {
  BellIcon,
  BookIcon,
  CalendarIcon,
  HomeIcon,
  LogoutIcon,
  SearchIcon,
  UserIcon,
  UsersIcon,
} from './icons';

const sidebarItems = [
  { href: '/app', key: 'dashboard', Icon: HomeIcon },
  { href: '/app/courses', key: 'myCourses', Icon: BookIcon },
  { href: '/app/appointments', key: 'appointments', Icon: CalendarIcon },
  { href: '/masters', key: 'masters', Icon: UsersIcon },
  { href: '/app/profile', key: 'profile', Icon: UserIcon },
] as const;

const mobileItems = [
  { href: '/app', key: 'dashboard', Icon: HomeIcon },
  { href: '/app/courses', key: 'courses', Icon: BookIcon },
  { href: '/app/appointments', key: 'appointments', Icon: CalendarIcon },
  { href: '/app/profile', key: 'profile', Icon: UserIcon },
] as const;

export function ClientShell({
  children,
  unreadNotifications,
}: {
  children: React.ReactNode;
  unreadNotifications: number;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const t = useTranslations('client');
  const tc = useTranslations('common');

  const isActive = (href: string) => {
    if (href === '/app') return pathname === '/app';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const initial = user?.name?.trim().slice(0, 1).toUpperCase() ?? 'Z';

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Link href="/app">
            <ZamanLogo />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {sidebarItems.map(({ href, key, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{t(key)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-xl bg-card p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.name ?? 'ZAMAN'}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email ?? t('roleClient')}
              </p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label={t('logout')}
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-danger"
              >
                <LogoutIcon className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <Link href="/app" className="lg:hidden">
              <ZamanLogo />
            </Link>

            <div className="relative hidden w-full max-w-md sm:block">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder={tc('search')}
                className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex items-center gap-2">
              {user && isMaster(user) && (
                <Link
                  href="/studio"
                  className="hidden items-center rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-card-foreground transition hover:bg-muted sm:inline-flex"
                  aria-label={t('switchToStudio')}
                >
                  {t('switchToStudio')}
                </Link>
              )}

              <Link
                href="/app/notifications"
                aria-label="Notifications"
                className="relative rounded-xl border border-border bg-card p-2 text-muted-foreground transition hover:text-foreground"
              >
                <BellIcon className="h-5 w-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold leading-5 text-accent-foreground">
                    {unreadNotifications > 99 ? '99+' : unreadNotifications}
                  </span>
                )}
              </Link>

              <div className="hidden sm:block">
                <ThemeSwitcher />
              </div>
              <div className="hidden sm:block">
                <LocaleSwitcher />
              </div>

              <Link
                href="/app/profile"
                className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 md:flex"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                  {initial}
                </span>
                <span className="text-left leading-tight">
                  <span className="block max-w-28 truncate text-sm font-semibold">
                    {user?.name ?? 'ZAMAN'}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {t('roleClient')}
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 lg:pb-8">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid h-16 max-w-md grid-cols-4">
          {mobileItems.map(({ href, key, Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition ${active ? 'text-primary' : 'text-muted-foreground'
                  }`}
              >
                <Icon className="h-5 w-5" />
                <span>{t(key)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}