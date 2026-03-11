'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, ArrowDownToLine, Receipt,
  ChevronLeft, LogOut, ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib';
import { useAuth, getUserDisplayName } from '@/context/AuthContext';

const navItems = [
  { label: 'Dashboard',    href: '/admin',               icon: LayoutDashboard },
  { label: 'Users',        href: '/admin/users',         icon: Users           },
  { label: 'Withdrawals',  href: '/admin/withdrawals',   icon: ArrowDownToLine },
  { label: 'Transactions', href: '/admin/transactions',  icon: Receipt         },
];

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  className,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  className?: string;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div
      className={cn(
        'relative flex flex-col border-r border-emerald-500/20 bg-surface-card transition-all duration-300 ease-in-out shadow-lg flex-shrink-0',
        collapsed ? 'w-[4.5rem]' : 'w-60',
        className,
      )}
    >
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3.5 top-[3.6rem] z-50 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-800 shadow-md border border-emerald-500/50 hover:bg-emerald-500/80 transition-colors"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <ChevronLeft
          className={cn('h-4 w-4 text-white transition-transform duration-300', collapsed && 'rotate-180')}
        />
      </button>

      {/* Logo */}
      <div className={cn('flex items-center px-4 py-4  border-b border-green-500/30', collapsed && 'justify-center px-2')}>
        <Image
          src="/images/home/logo.png"
          width={collapsed ? 36 : 40}
          height={collapsed ? 27 : 40}
          alt="Physio Coin Logo"
          className="object-contain transition-all duration-300"
        />
        <div
          className={cn(
            'transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap',
            collapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-40 ml-2',
          )}
        >
          <p className="text-white text-sm font-bold leading-tight">Physio Coin</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
        {navItems.map(({ label, href, icon: Icon }) => {
          const isActive = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={cn(
                'group relative flex items-center gap-3 px-3 py-2.5 rounded-badge transition-all duration-200',
                isActive
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white',
                collapsed && 'justify-center px-2',
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-emerald-500" />
              )}
              <Icon
                width={20}
                height={20}
                className={cn('shrink-0', isActive ? 'text-emerald-400' : 'opacity-60 group-hover:opacity-100')}
              />
              {!collapsed && <span className="text-sm font-medium truncate">{label}</span>}

              {/* Tooltip when collapsed */}
              {collapsed && (
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-badge bg-surface px-2.5 py-1 text-xs text-white opacity-0 shadow-lg border border-surface-border group-hover:opacity-100 transition-opacity z-50">
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom — user info + sign out */}
      <div className={cn('border-t border-emerald-500/30 p-3 space-y-2', collapsed && 'px-1')}>
        {/* User chip */}
        {!collapsed && user && (
          <div className="flex items-center gap-2 rounded-badge border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
            <div className="h-6 w-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <ShieldCheck size={12} className="text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{getUserDisplayName(user)}</p>
              <p className="text-[10px] text-emerald-400">Administrator</p>
            </div>
          </div>
        )}

        {/* Sign out */}
        <button
          onClick={logout}
          title="Sign Out"
          className={cn(
            'flex w-full items-center gap-2 rounded-badge px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 transition-colors whitespace-nowrap',
            collapsed && 'justify-center px-2',
          )}
        >
          <LogOut size={16} className="shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}
