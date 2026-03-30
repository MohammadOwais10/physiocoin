'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, ArrowDownToLine, Receipt,
  ChevronLeft, LogOut, ShieldCheck, Coins, Settings, Gift,
  Shield, TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib';
import { useAuth, getUserDisplayName } from '@/context/AuthContext';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard',    href: '/admin',              icon: LayoutDashboard },
    ],
  },
  {
    label: 'Management',
    items: [
      { label: 'Users',        href: '/admin/users',        icon: Users           },
      { label: 'Gifts',        href: '/admin/gifts',        icon: Gift            },
    ],
  },
  {
    label: 'Staking',
    items: [
      { label: 'Pending Withdrawals', href: '/admin/staking/pending-withdrawals', icon: ArrowDownToLine },
      { label: 'Processed Withdrawals', href: '/admin/staking/processed-withdrawals', icon: Receipt },
      { label: 'System Stats', href: '/admin/staking/system-stats', icon: TrendingUp },
      { label: 'Users With Stakes', href: '/admin/staking/users-with-stakes', icon: Users },
    ],
  },
  {
    label: 'Finances',
    items: [
      { label: 'Withdrawals',  href: '/admin/withdrawals',  icon: ArrowDownToLine },
      { label: 'Transactions', href: '/admin/transactions', icon: Receipt         },
    ],
  },
  // {
  //   label: 'PHYC Token',
  //   items: [
  //     { label: 'PHYC Stats',       href: '/admin/phy',              icon: Coins           },
  //     { label: 'PHYC Withdrawals', href: '/admin/phy-withdrawals',  icon: ArrowDownToLine },
  //   ],
  // },
  {
    label: 'System',
    items: [
      { label: 'Controls',     href: '/admin/system',       icon: Settings        },
    ],
  },
];

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  className,
  onNavClick,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  className?: string;
  onNavClick?: () => void;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div
      className={cn(
        'relative flex flex-col border-r border-emerald-500/20 bg-[#0a0f0a] transition-all duration-300 ease-in-out shadow-xl flex-shrink-0',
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
        <ChevronLeft className={cn('h-4 w-4 text-white transition-transform duration-300', collapsed && 'rotate-180')} />
      </button>

      {/* Logo */}
      <div className={cn('flex items-center px-4 py-4 border-b border-emerald-500/20', collapsed && 'justify-center px-2')}>
        <Image
          src="/images/home/logo.png"
          width={collapsed ? 32 : 36}
          height={collapsed ? 32 : 36}
          alt="Physio Coin Logo"
          className="object-contain transition-all duration-300 shrink-0"
        />
        <div className={cn('transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap', collapsed ? 'opacity-0 max-w-0' : 'opacity-100 max-w-40 ml-2.5')}>
          <p className="text-white text-sm font-bold leading-tight">Physio Coin</p>
          <p className="text-[10px] text-emerald-400 font-medium mt-0.5 uppercase tracking-widest">Admin Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {/* Section label */}
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-semibold text-gray-600 uppercase tracking-widest">
                {section.label}
              </p>
            )}
            {collapsed && <div className="h-px bg-emerald-500/10 mx-2 mb-2" />}

            <div className="space-y-0.5">
              {section.items.map(({ label, href, icon: Icon }) => {
                const isActive = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavClick}
                    title={collapsed ? label : undefined}
                    className={cn(
                      'group relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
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
                      width={18}
                      height={18}
                      className={cn('shrink-0', isActive ? 'text-emerald-400' : 'opacity-60 group-hover:opacity-100')}
                    />
                    {!collapsed && <span className="text-sm font-medium truncate">{label}</span>}

                    {/* Collapsed tooltip */}
                    {collapsed && (
                      <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-[#111] border border-emerald-500/20 px-2.5 py-1.5 text-xs text-white opacity-0 shadow-xl group-hover:opacity-100 transition-opacity z-50">
                        {label}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className={cn('border-t border-emerald-500/20 p-3 space-y-2', collapsed && 'px-1')}>
        {/* User chip */}
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-2.5">
            <div className="h-7 w-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck size={13} className="text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{getUserDisplayName(user)}</p>
              <p className="text-[10px] text-emerald-400">Administrator</p>
            </div>
          </div>
        )}

        {/* Sign out */}
        <button
          onClick={logout}
          title={collapsed ? 'Sign Out' : undefined}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-400/10 transition-colors',
            collapsed && 'justify-center px-2',
          )}
        >
          <LogOut size={15} className="shrink-0" />
          {!collapsed && <span className="font-medium">Sign Out</span>}
        </button>
      </div>
    </div>
  );
}
