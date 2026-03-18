'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Link from 'next/link';
import { format } from 'date-fns';
import {
  Users, DollarSign, ArrowDownToLine, Receipt, Loader2,
  Play, RefreshCw, AlertTriangle, ChevronRight, ShieldCheck,
  TrendingUp, Clock, CheckCircle2, UserCheck, Zap,
  Wallet, Gift, CalendarDays, UserX, BadgeCheck, BarChart3,
} from 'lucide-react';
import { cn } from '@/lib';
import { adminService } from '@/services/admin.service';
import { getApiError } from '@/lib/api';
import { useAuth, getUserDisplayName } from '@/context/AuthContext';
import type { AdminUserItem, AdminWithdrawalItem } from '@/types/backend';

type PendingAction = 'distribute' | 'reset' | null;

/* ── Helpers ── */
function initials(first = '', last = '', email = '') {
  if (first) return `${first[0]}${last?.[0] ?? ''}`.toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">{children}</p>
  );
}

/* ── Stat card — same GlassStat style as user dashboard ── */
function StatCard({ label, value, sub, icon }: {
  label: string; value: string | number; sub: string; icon: React.ReactNode;
}) {
  return (
    <div className="relative rounded-card p-[1px] bg-gradient-to-br from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30">
      <div className="rounded-card bg-surface-card p-5 h-full flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">{label}</p>
          <div className="h-9 w-9 rounded-badge bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold text-white leading-tight">{value}</p>
          <p className="text-sm text-gray-500 mt-0.5">{sub}</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardView() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const { data: dashRes, isLoading, error } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminService.getDashboard(),
    staleTime: 30_000,
    retry: 1,
  });

  const { data: usersRes } = useQuery({
    queryKey: ['admin', 'users', 1, ''],
    queryFn: () => adminService.getUsers(1, 5),
    staleTime: 30_000,
  });

  const { data: withdrawRes } = useQuery({
    queryKey: ['admin', 'withdrawals', 1, 'pending'],
    queryFn: () => adminService.getWithdrawals(1, 5, 'pending'),
    staleTime: 30_000,
  });

  const distributeMutation = useMutation({
    mutationFn: adminService.distributeMonthlyIncome,
    onSuccess: (res) => {
      toast.success(res.message || 'Monthly income distributed');
      setPendingAction(null);
      qc.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (err) => { toast.error(getApiError(err)); setPendingAction(null); },
  });

  const resetMutation = useMutation({
    mutationFn: adminService.resetMonthlyEarnings,
    onSuccess: (res) => {
      toast.success(res.message || 'Monthly earnings reset');
      setPendingAction(null);
      qc.invalidateQueries({ queryKey: ['admin'] });
    },
    onError: (err) => { toast.error(getApiError(err)); setPendingAction(null); },
  });

  const handleConfirmedAction = () => {
    if (pendingAction === 'distribute') distributeMutation.mutate();
    if (pendingAction === 'reset') resetMutation.mutate();
  };

  const d                    = dashRes?.data;
  const recentUsers: AdminUserItem[]            = usersRes?.data ?? [];
  const pendingWithdrawals: AdminWithdrawalItem[] = withdrawRes?.data ?? [];
  const pendingCount         = d?.withdrawals?.pending ?? 0;
console.log("d",d)
  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-emerald-400" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-red-400">
        <AlertTriangle size={32} />
        <p className="text-sm">{getApiError(error)}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ── Welcome banner ── */}
      <div className="relative overflow-hidden rounded-card border border-emerald-500/20 bg-surface-card">
        {/* top accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
        <div className="px-6 py-5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-badge bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck size={22} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-widest mb-0.5">Admin Control Panel</p>
              <p className="text-xl font-bold text-white">
                {getUserDisplayName(user) || 'Administrator'}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 mt-1">
                <Zap size={9} /> Super Administrator · Full Access
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6 text-center">
            <div>
              <p className="text-2xl font-bold text-white">{d?.users?.total ?? 0}</p>
              <p className="text-[11px] text-gray-500">Total Users</p>
            </div>
            <div className="w-px h-8 bg-emerald-500/20" />
            <div>
              <p className="text-2xl font-bold text-emerald-400">${(d?.investment?.total ?? 0).toLocaleString()}</p>
              <p className="text-[11px] text-gray-500">Total Investment</p>
            </div>
            <div className="w-px h-8 bg-emerald-500/20" />
            <div>
              <p className={cn('text-2xl font-bold', pendingCount > 0 ? 'text-yellow-400' : 'text-white')}>
                {pendingCount}
              </p>
              <p className="text-[11px] text-gray-500">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── 4 stat cards ── */}
      <SectionLabel>System Overview</SectionLabel>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users"         value={d?.users?.total ?? 0}                               sub={`${d?.users?.active ?? 0} active`}          icon={<Users size={18} />}           />
        <StatCard label="Total Investment"    value={`$${(d?.investment?.total ?? 0).toLocaleString()}`} sub="All-time USDT"                               icon={<DollarSign size={18} />}      />
        <StatCard label="Pending Withdrawals" value={pendingCount}                                        sub={`${d?.withdrawals?.total ?? 0} total`}       icon={<ArrowDownToLine size={18} />} />
        <StatCard label="Transactions"        value={d?.transactions?.total ?? 0}                        sub={`${d?.transactions?.pending ?? 0} pending`}  icon={<Receipt size={18} />}         />
      </div>

      {/* ── Withdrawal status strip ── */}
      {d?.withdrawals && (
        <>
          <SectionLabel>Withdrawal Status</SectionLabel>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Pending',   value: d.withdrawals.pending,  bar: 'bg-yellow-500',  text: 'text-yellow-400',  border: 'border-yellow-500/20',  bg: 'bg-yellow-500/5'  },
              { label: 'Approved',  value: d.withdrawals.approved, bar: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/20', bg: 'bg-emerald-500/5' },
              { label: 'Rejected',  value: d.withdrawals.rejected, bar: 'bg-red-500',     text: 'text-red-400',     border: 'border-red-500/20',     bg: 'bg-red-500/5'     },
              { label: 'Total',     value: d.withdrawals.total,    bar: 'bg-emerald-700', text: 'text-white',       border: 'border-emerald-500/20', bg: 'bg-surface-card'  },
            ].map((s) => {
              const total = d.withdrawals.total || 1;
              const pct   = Math.min((s.value / total) * 100, 100);
              return (
                <div key={s.label} className={cn('rounded-xl border p-4', s.border, s.bg)}>
                  <p className="text-[11px] text-gray-500 mb-2">{s.label}</p>
                  <p className={cn('text-2xl font-bold mb-2', s.text)}>{s.value}</p>
                  <div className="h-1 rounded-full bg-white/10">
                    <div className={cn('h-1 rounded-full transition-all', s.bar)} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── Power actions + Pending withdrawals ── */}
      <SectionLabel>Controls & Alerts</SectionLabel>
      <div className="grid lg:grid-cols-2 gap-4">

        {/* Power actions */}
        <div className="rounded-card border border-emerald-500/20 bg-surface-card p-5 flex flex-col gap-4">
          <p className="text-sm font-semibold text-white">Admin Controls</p>

          {/* Distribute income */}
          <button
            onClick={() => setPendingAction('distribute')}
            disabled={distributeMutation.isPending}
            className="group flex items-center gap-4 rounded-xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/50 p-4 text-left transition-all disabled:opacity-50"
          >
            <div className="h-11 w-11 rounded-badge bg-emerald-500/20 flex items-center justify-center shrink-0">
              <Play size={18} className="text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">Distribute Monthly Income</p>
              <p className="text-[11px] text-gray-500 mt-0.5">Pay 0.5% direct income to all active users</p>
            </div>
            <ChevronRight size={14} className="text-gray-600 group-hover:text-emerald-400 transition-colors" />
          </button>

          {/* Reset earnings */}
          <button
            onClick={() => setPendingAction('reset')}
            disabled={resetMutation.isPending}
            className="group flex items-center gap-4 rounded-xl border border-emerald-500/15 bg-white/[0.02] hover:bg-white/[0.04] hover:border-emerald-500/30 p-4 text-left transition-all disabled:opacity-50"
          >
            <div className="h-11 w-11 rounded-badge bg-white/5 flex items-center justify-center shrink-0">
              <RefreshCw size={18} className="text-gray-400 group-hover:text-emerald-400 transition-colors" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">Reset Monthly Earnings</p>
              <p className="text-[11px] text-gray-500 mt-0.5">Reset monthly counters for all users</p>
            </div>
            <ChevronRight size={14} className="text-gray-600 group-hover:text-emerald-400 transition-colors" />
          </button>

          {/* Quick nav links */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { label: 'Users',        href: '/admin/users',        icon: UserCheck      },
              { label: 'Withdrawals',  href: '/admin/withdrawals',  icon: ArrowDownToLine },
              { label: 'Transactions', href: '/admin/transactions', icon: Receipt        },
            ].map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center gap-1.5 rounded-badge border border-emerald-500/20 bg-emerald-500/5 py-3 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/40 transition-all"
              >
                <Icon size={15} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Pending withdrawals */}
        <div className="rounded-card border border-emerald-500/20 bg-surface-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-white">Pending Withdrawals</p>
              {pendingCount > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-yellow-500/20 border border-yellow-500/30 text-[10px] font-bold text-yellow-400">
                  {pendingCount}
                </span>
              )}
            </div>
            <Link href="/admin/withdrawals" className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
              View all <ChevronRight size={12} />
            </Link>
          </div>

          {pendingWithdrawals.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8">
              <div className="h-10 w-10 rounded-badge bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 size={20} className="text-emerald-400" />
              </div>
              <p className="text-sm text-gray-500">All clear — no pending withdrawals</p>
            </div>
          ) : (
            <div className="flex-1 space-y-2">
              {pendingWithdrawals.slice(0, 4).map((w) => {
                const name = typeof w.userId === 'object' && w.userId !== null
                  ? [w.userId.firstName, w.userId.lastName].filter(Boolean).join(' ') || w.userId.email
                  : String(w.userId ?? '—');
                const ini = typeof w.userId === 'object' && w.userId !== null
                  ? initials(w.userId.firstName, w.userId.lastName, w.userId.email)
                  : '??';
                return (
                  <div key={w._id} className="flex items-center gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.03] px-3 py-2.5">
                    <div className="h-8 w-8 rounded-badge bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-[11px] font-bold text-emerald-400 shrink-0">
                      {ini}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white truncate">{name}</p>
                      <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                        <Clock size={9} />
                        {w.createdAt ? format(new Date(w.createdAt), 'MMM d, HH:mm') : '—'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-white">${(w.amount ?? 0).toLocaleString()}</p>
                      <span className="text-[10px] text-yellow-400 font-medium">pending</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Recent users ── */}
      <SectionLabel>Recent Users</SectionLabel>
      <div className="rounded-card border border-emerald-500/20 bg-surface-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-emerald-500/20">
          <p className="text-sm font-semibold text-white">Latest Registrations</p>
          <Link href="/admin/users" className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
            All users <ChevronRight size={12} />
          </Link>
        </div>

        {recentUsers.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-10">No users yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-emerald-500/[0.04] border-b border-emerald-500/20">
              <tr>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Package</th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Investment</th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {recentUsers.map((u) => {
                const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email;
                const ini  = initials(u.firstName, u.lastName, u.email);
                return (
                  <tr key={u._id} className="hover:bg-emerald-500/[0.03] transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-badge bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-[11px] font-bold text-emerald-400 shrink-0">
                          {ini}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-white">{name}</p>
                          <p className="text-[11px] text-gray-500 truncate max-w-[150px]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {u.package ? (
                        <span className="inline-flex rounded-badge border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-400 capitalize">
                          {u.package}
                        </span>
                      ) : (
                        <span className="text-[11px] text-gray-600">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-semibold text-white">
                      ${(u.investmentAmount ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn(
                        'inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium',
                        u.isEmailVerified
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-red-500/10    text-red-400    border-red-500/20',
                      )}>
                        {u.isEmailVerified ? 'Verified' : 'Not Verified'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-[11px] text-gray-500">
                      {u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Investment breakdown ── */}
      {d?.investment && (
        <>
          <SectionLabel>Investment Breakdown</SectionLabel>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Total Investment', value: `$${(d.investment.total ?? 0).toLocaleString()}`,   sub: 'All-time USDT',           icon: <DollarSign size={16} /> },
              { label: 'No. Investors',      value: `${(d.users?.active ?? 0).toLocaleString()}`,      sub: 'Currently active',        icon: <TrendingUp size={16} /> },
              { label: 'Avg per Investor',     value: d?.users?.total
                  ? `$${Math.round((d.investment.total ?? 0) / d.users.total).toLocaleString()}`
                  : '$0',                                                                               sub: 'Per registered user',    icon: <Users size={16} />     },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-badge bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                  {s.icon}
                </div>
                <div>
                  <p className="text-[11px] text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold text-white mt-0.5">{s.value}</p>
                  <p className="text-[11px] text-gray-600">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── Platform wallet stats ── */}
      {d?.wallets && (
        <>
          <SectionLabel>Platform Wallet Stats</SectionLabel>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Earnings',       value: `$${(d.wallets.totalEarnings ?? 0).toLocaleString()}`,            sub: 'All users combined',     icon: <TrendingUp size={16} />  },
              { label: 'Total Withdrawable',   value: `$${(d.wallets.totalWithdrawableBalance ?? 0).toLocaleString()}`, sub: 'Available to withdraw',  icon: <Wallet size={16} />     },
              { label: 'Total Reward Balance', value: `$${(d.wallets.totalRewardBalance ?? 0).toLocaleString()}`,       sub: 'Unclaimed rewards',      icon: <Gift size={16} />       },
              { label: 'Monthly Earnings',     value: `$${(d.wallets.totalMonthlyEarnings ?? 0).toLocaleString()}`,     sub: 'This month platform-wide', icon: <CalendarDays size={16} /> },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-badge bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                  {s.icon}
                </div>
                <div>
                  <p className="text-[11px] text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold text-white mt-0.5">{s.value}</p>
                  <p className="text-[11px] text-gray-600">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── User & transaction breakdown ── */}
      {d && (
        <>
          <SectionLabel>User & Transaction Breakdown</SectionLabel>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Active Users',         value: d.users?.active ?? 0,                             sub: 'With active package',    icon: <BadgeCheck size={16} />,  color: 'text-emerald-400' },
              { label: 'Inactive Users',        value: d.users?.inactive ?? 0,                           sub: 'No active package',      icon: <UserX size={16} />,       color: 'text-red-400'     },
              { label: 'Confirmed Transactions', value: d.transactions?.confirmed ?? 0,                  sub: 'Successfully processed', icon: <CheckCircle2 size={16} />, color: 'text-emerald-400' },
              { label: 'Pending Transactions',  value: d.transactions?.pending ?? 0,                     sub: 'Awaiting confirmation',  icon: <BarChart3 size={16} />,   color: 'text-yellow-400'  },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center gap-4">
                <div className={cn('h-10 w-10 rounded-badge bg-emerald-500/10 flex items-center justify-center shrink-0', s.color)}>
                  {s.icon}
                </div>
                <div>
                  <p className="text-[11px] text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold text-white mt-0.5">{s.value.toLocaleString()}</p>
                  <p className="text-[11px] text-gray-600">{s.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── Confirmation modal ── */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-card border border-emerald-500/20 bg-surface-card shadow-2xl overflow-hidden">
            {/* top accent */}
            <div className="h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-badge bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center shrink-0">
                  <AlertTriangle size={18} className="text-yellow-400" />
                </div>
                <h2 className="text-base font-semibold text-white">
                  {pendingAction === 'distribute' ? 'Distribute Monthly Income?' : 'Reset Monthly Earnings?'}
                </h2>
              </div>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                {pendingAction === 'distribute'
                  ? 'This will distribute 0.5% monthly direct income to ALL active users. This action cannot be undone.'
                  : 'This will reset monthly earnings counters for ALL users. This action cannot be undone.'}
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setPendingAction(null)}
                  className="flex-1 rounded-badge border border-white/10 px-4 py-2.5 text-sm text-gray-400 hover:text-white hover:border-white/20 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmedAction}
                  disabled={distributeMutation.isPending || resetMutation.isPending}
                  className="flex-1 flex items-center justify-center gap-2 rounded-badge bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-60"
                >
                  {(distributeMutation.isPending || resetMutation.isPending) && (
                    <Loader2 size={13} className="animate-spin" />
                  )}
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
