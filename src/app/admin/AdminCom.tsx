'use client';

import React, { useState, useCallback } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Footer from '@/components/sidebar/footer';
import { usePathname } from 'next/navigation';
import { Menu, ShieldCheck, Calendar } from 'lucide-react';
import { useAuth, getUserDisplayName } from '@/context/AuthContext';
import { format } from 'date-fns';

const getPageMeta = (pathname: string): { title: string; crumbs: string[] } => {
  if (pathname === '/admin')              return { title: 'Dashboard',   crumbs: ['Admin', 'Dashboard']          };
  if (pathname === '/admin/users')        return { title: 'Users',       crumbs: ['Admin', 'Users']              };
  if (pathname.startsWith('/admin/users/'))return{ title: 'User Detail', crumbs: ['Admin', 'Users', 'Detail']   };
  if (pathname === '/admin/withdrawals')  return { title: 'Withdrawals', crumbs: ['Admin', 'Withdrawals']        };
  if (pathname === '/admin/transactions') return { title: 'Transactions',crumbs: ['Admin', 'Transactions']       };
  if (pathname === '/admin/phy')          return { title: 'PHYC Stats',   crumbs: ['Admin', 'PHYC Token', 'Stats'] };
  if (pathname === '/admin/gifts')            return { title: 'Gifts',           crumbs: ['Admin', 'Gifts']                     };
  if (pathname === '/admin/phy-withdrawals')  return { title: 'PHYC Withdrawals', crumbs: ['Admin', 'PHYC Token', 'Withdrawals']  };
  if (pathname === '/admin/system')           return { title: 'Controls',        crumbs: ['Admin', 'System', 'Controls']        };
  return { title: 'Admin', crumbs: ['Admin'] };
};

export default function AdminCom({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleSetCollapsed = useCallback((v: boolean) => setCollapsed(v), []);
  const pathname = usePathname();
  const { user } = useAuth();
  const { title, crumbs } = getPageMeta(pathname);
  const displayName = user ? getUserDisplayName(user) : '';
  const initial = displayName.slice(0, 1).toUpperCase();

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className={`${collapsed ? 'w-[4.5rem]' : 'w-60'} hidden lg:block shrink-0 transition-all duration-300 ease-in-out`}>
        <AdminSidebar
          className="h-screen fixed top-0 left-0"
          collapsed={collapsed}
          setCollapsed={handleSetCollapsed}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 lg:hidden">
            <AdminSidebar
              className="h-screen"
              collapsed={false}
              setCollapsed={() => {}}
              onNavClick={() => setMobileOpen(false)}
            />
          </div>
        </>
      )}

      {/* Main */}
      <main className="flex-1 overflow-y-auto">

        {/* ── Top Header Bar ── */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-emerald-500/20 bg-[#0a0f0a]/90 backdrop-blur-md px-4 sm:px-6 h-14 shrink-0">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden flex items-center justify-center h-8 w-8 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Menu size={18} />
          </button>

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs">
            {crumbs.map((crumb, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-white/20">/</span>}
                <span className={i === crumbs.length - 1 ? 'text-white font-semibold' : 'text-gray-500'}>
                  {crumb}
                </span>
              </React.Fragment>
            ))}
          </nav>

          <div className="flex-1" />

          {/* Date */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-500 border border-white/10 rounded-lg px-2.5 py-1">
            <Calendar size={11} />
            {format(new Date(), 'MMM d, yyyy')}
          </div>

          {/* System status dot */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-emerald-400 border border-emerald-500/20 rounded-lg px-2.5 py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            System Online
          </div>

          {/* Admin badge */}
          {user && (
            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              <div className="hidden sm:block text-right leading-none">
                <p className="text-xs font-semibold text-white">{displayName}</p>
                <p className="text-[10px] text-emerald-400 mt-0.5">Administrator</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
                {initial || <ShieldCheck size={14} />}
              </div>
            </div>
          )}
        </header>

        {/* ── Page content ── */}
        <div className="px-4 py-6 sm:px-8 sm:py-8 min-h-[calc(100vh-3.5rem)] flex flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </main>
    </div>
  );
}
