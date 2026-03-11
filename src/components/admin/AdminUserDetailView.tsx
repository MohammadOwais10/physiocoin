'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Link from 'next/link';
import { format } from 'date-fns';
import {
  ArrowLeft, User, GitBranch, Layers, Play, Loader2,
  AlertTriangle, ShieldCheck, Mail, Calendar, DollarSign,
  Package, Hash, CheckCircle2, XCircle, Clock, ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib';
import { adminService } from '@/services/admin.service';
import { getApiError } from '@/lib/api';

/* ── Types (backend responses typed as unknown — we cast safely) ── */
interface UserDetail {
  _id: string; firstName: string; lastName: string; email: string;
  referralCode: string; role: string; isEmailVerified: boolean;
  isActive: boolean; package?: string; packageStatus?: string;
  investmentAmount?: number; monthlyCap?: number; createdAt: string;
  sponsorId?: { _id: string; email: string; referralCode: string } | null;
}

interface PairLog {
  pairNumber: number; rewardEarned: number; timestamp: string;
  leftVolume: number; rightVolume: number;
}

interface MLMNode {
  id?: string; _id?: string;
  email?: string; referralCode?: string;
  firstName?: string; lastName?: string;
  package?: string; investmentAmount?: number;
  children?: MLMNode[];
}

/* ── Tree design tokens (mirrors BinaryTreeView) ── */
const TREE_DEPTH_CONFIG = [
  { border: 'border-emerald-500',    bg: 'bg-emerald-500/10', accent: 'bg-emerald-500',    avatar: 'bg-emerald-500/25 text-emerald-200 border-emerald-500/60', badge: 'bg-emerald-500 text-white',          line: 'bg-emerald-500/60', dot: 'bg-emerald-400' },
  { border: 'border-sky-400/70',     bg: 'bg-sky-500/10',     accent: 'bg-sky-400',        avatar: 'bg-sky-500/20 text-sky-200 border-sky-400/50',            badge: 'bg-sky-500/25 text-sky-300',         line: 'bg-sky-500/50',     dot: 'bg-sky-400'     },
  { border: 'border-violet-400/60',  bg: 'bg-violet-500/10',  accent: 'bg-violet-400',     avatar: 'bg-violet-500/20 text-violet-200 border-violet-400/50',   badge: 'bg-violet-500/20 text-violet-300',   line: 'bg-violet-500/40',  dot: 'bg-violet-400'  },
  { border: 'border-amber-400/50',   bg: 'bg-amber-500/10',   accent: 'bg-amber-400',      avatar: 'bg-amber-500/20 text-amber-200 border-amber-400/40',      badge: 'bg-amber-500/20 text-amber-300',     line: 'bg-amber-500/35',   dot: 'bg-amber-400'   },
];

function treeInitials(str: string): string {
  const base = str.includes('@') ? str.split('@')[0] : str;
  return base.split(/[\s._-]+/).map((w) => w[0]?.toUpperCase() ?? '').filter(Boolean).join('').slice(0, 2) || '?';
}

function nodeName(node: MLMNode): string {
  return [node.firstName, node.lastName].filter(Boolean).join(' ') || node.email?.split('@')[0] || 'Unknown';
}

function TreeEmptySlot({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/10 bg-white/[0.015] w-[140px] py-5">
      <div className="h-10 w-10 rounded-full border border-dashed border-white/15 flex items-center justify-center">
        <span className="text-white/25 text-xl leading-none font-light">+</span>
      </div>
      <div className="text-center">
        <p className="text-[10px] font-semibold text-white/25 tracking-wide uppercase">{label}</p>
        <p className="text-[9px] text-white/15 mt-0.5">Empty Slot</p>
      </div>
    </div>
  );
}

/* ── Tree Node ── */
// Backend returns { id, firstName, lastName, email, investmentAmount, children: [] }
// This is a referral/level tree (multi-ary), not binary left/right.
function TreeNode({ node, depth = 0 }: { node: MLMNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const children = node.children ?? [];
  const hasChildren = children.length > 0;
  const c = TREE_DEPTH_CONFIG[Math.min(depth, TREE_DEPTH_CONFIG.length - 1)];
  const name = nodeName(node);
  const initials = treeInitials(name);
  const n = children.length;

  return (
    <div className="flex flex-col items-center">
      {/* Node card */}
      <div
        onClick={() => hasChildren && setOpen((o) => !o)}
        className={cn(
          'relative rounded-xl border-2 p-3 text-center transition-all duration-200 w-[148px] select-none',
          c.border, c.bg,
          depth === 0 && 'w-[164px] ring-4 ring-emerald-500/20 shadow-xl shadow-emerald-500/20',
          hasChildren && 'cursor-pointer hover:brightness-110 active:scale-95',
        )}
      >
        {/* Left accent bar */}
        <div className={cn('absolute left-0 inset-y-3 w-1 rounded-r-full', c.accent)} />

        {/* Avatar */}
        <div className={cn(
          'mx-auto mb-2 rounded-full border-2 flex items-center justify-center font-bold',
          depth === 0 ? 'h-12 w-12 text-base' : 'h-10 w-10 text-sm',
          c.avatar,
        )}>
          {initials}
        </div>

        {/* Name */}
        <p className="text-[11px] font-semibold text-white/90 truncate leading-snug">{name}</p>

        {/* Role badge — inside card */}
        <div className={cn(
          'mx-auto mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase',
          c.badge,
        )}>
          {depth === 0 ? '★ ROOT' : `L${depth}`}
        </div>

        {/* Package */}
        {node.package && (
          <div className="mt-1.5 flex items-center justify-center gap-1">
            <div className={cn('h-1.5 w-1.5 rounded-full', c.dot)} />
            <span className="text-[10px] text-white/55 capitalize">{node.package}</span>
          </div>
        )}

        {/* Investment */}
        {node.investmentAmount != null && node.investmentAmount > 0 && (
          <p className="mt-0.5 text-[10px] text-white/30 font-mono">${node.investmentAmount.toLocaleString()}</p>
        )}

        {/* Child count badge */}
        {hasChildren && (
          <div className="mt-2 flex items-center justify-center gap-1">
            <span className="text-[10px] text-white/30">{n} referral{n !== 1 ? 's' : ''}</span>
            <ChevronDown
              size={11}
              className={cn('text-white/35 transition-transform duration-300', !open && '-rotate-180')}
            />
          </div>
        )}
      </div>

      {/* Connectors + children */}
      {hasChildren && open && (
        <>
          {/* Vertical stem: card → bridge */}
          <div className={cn('w-0.5 h-10', c.line)} />

          {/* Children row */}
          <div className="relative flex">
            {/* Horizontal bridge spans from center of first child to center of last child.
                Each child is flex-1, so center of child i = (i + 0.5) / n * 100%.
                left = (0.5/n)*100%, right = (0.5/n)*100% */}
            {n > 1 && (
              <div
                className={cn('absolute top-0 h-0.5 pointer-events-none', c.line)}
                style={{ left: `${50 / n}%`, right: `${50 / n}%` }}
              />
            )}

            {children.map((child, i) => (
              <div key={child.id ?? i} className="flex-1 flex flex-col items-center min-w-[180px]">
                {/* Vertical drop: bridge → child */}
                <div className={cn('w-0.5 h-10', c.line)} />
                <TreeNode node={child} depth={depth + 1} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ── Main ── */
export default function AdminUserDetailView({ userId }: { userId: string }) {
  const qc = useQueryClient();

  const { data: userRes, isLoading: userLoading } = useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: () => adminService.getUserById(userId),
    staleTime: 30_000,
  });

  const { data: treeRes, isLoading: treeLoading } = useQuery({
    queryKey: ['admin', 'mlm-tree', userId],
    queryFn: () => adminService.getMLMTree(userId),
    staleTime: 60_000,
  });

  const { data: pairsRes, isLoading: pairsLoading } = useQuery({
    queryKey: ['admin', 'pair-logs', userId],
    queryFn: () => adminService.getPairLogs(userId),
    staleTime: 60_000,
  });

  const distributeMutation = useMutation({
    mutationFn: () => adminService.distributeMonthlyIncomeForUser(userId),
    onSuccess: (res) => {
      toast.success(res.message || 'Income distributed for this user');
      qc.invalidateQueries({ queryKey: ['admin', 'user', userId] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  if (userLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-emerald-400" size={28} />
      </div>
    );
  }

  const resData = userRes?.data as { user?: UserDetail } | UserDetail | undefined;
  const u = (resData as { user?: UserDetail })?.user ?? (resData as UserDetail | undefined);
  if (!u) {
    return (
      <div className="flex flex-col items-center py-20 gap-3 text-red-400">
        <AlertTriangle size={28} />
        <p className="text-sm">User not found</p>
        <Link href="/admin/users" className="text-xs text-emerald-400 hover:underline">← Back to Users</Link>
      </div>
    );
  }

  const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || 'Unknown';
  const ini  = name.slice(0, 2).toUpperCase();

  // Backend returns { success, data: { id, firstName, lastName, email, investmentAmount, children: [] } }
  const treeRoot = treeRes?.data as MLMNode | undefined;

  // Pair logs
  const pairsData = pairsRes?.data as { pairs?: PairLog[]; history?: PairLog[] } | PairLog[] | undefined;
  const pairs: PairLog[] = Array.isArray(pairsData)
    ? pairsData
    : (pairsData as { pairs?: PairLog[]; history?: PairLog[] })?.pairs
      ?? (pairsData as { pairs?: PairLog[]; history?: PairLog[] })?.history
      ?? [];

  return (
    <div className="space-y-6">

      {/* Back + Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link
          href="/admin/users"
          className="flex items-center gap-1.5 rounded-badge border border-emerald-500/20 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors"
        >
          <ArrowLeft size={12} /> Users
        </Link>
        <div className="h-4 w-px bg-white/10" />
        <p className="text-sm text-gray-400">User Detail</p>
      </div>

      {/* User profile card */}
      <div className="relative overflow-hidden rounded-card border border-emerald-500/20 bg-surface-card">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
        <div className="p-6">
          <div className="flex items-start justify-between flex-wrap gap-4">

            {/* Left: avatar + info */}
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-badge bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-lg font-bold text-emerald-400 shrink-0">
                {ini}
              </div>
              <div>
                <p className="text-xl font-bold text-white">{name}</p>
                <p className="text-sm text-gray-400 mt-0.5">{u.email}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
                    u.isEmailVerified
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-red-500/30 bg-red-500/10 text-red-400',
                  )}>
                    {u.isEmailVerified ? <CheckCircle2 size={9} /> : <XCircle size={9} />}
                    {u.isEmailVerified ? 'Active' : 'Inactive'}
                  </span>
                  {u.role === 'admin' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                      <ShieldCheck size={9} /> Admin
                    </span>
                  )}
                  {u.package && (
                    <span className="inline-flex rounded-badge border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 capitalize">
                      {u.package}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: distribute action */}
            <button
              onClick={() => distributeMutation.mutate()}
              disabled={distributeMutation.isPending}
              className="inline-flex items-center gap-2 rounded-badge bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-60"
            >
              {distributeMutation.isPending
                ? <Loader2 size={13} className="animate-spin" />
                : <Play size={13} />}
              Distribute Income
            </button>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-6">
            {[
              { label: 'Referral Code', value: u.referralCode,                                        icon: <Hash size={13} />,         mono: true  },
              { label: 'Package',       value: u.package ?? '—',                                      icon: <Package size={13} />,      mono: false },
              { label: 'Investment',    value: `$${(u.investmentAmount ?? 0).toLocaleString()}`,       icon: <DollarSign size={13} />,   mono: false },
              { label: 'Monthly Cap',   value: `$${(u.monthlyCap ?? 0).toLocaleString()}`,             icon: <DollarSign size={13} />,   mono: false },
              { label: 'Email Verified',value: u.isEmailVerified ? 'Verified' : 'Not verified',       icon: <Mail size={13} />,         mono: false },
              { label: 'Sponsor',       value: u.sponsorId?.email ?? 'None',                          icon: <User size={13} />,         mono: false },
              { label: 'Joined',        value: u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—', icon: <Calendar size={13} />, mono: false },
              { label: 'Role',          value: u.role ?? 'user',                                      icon: <ShieldCheck size={13} />,  mono: false },
            ].map((f) => (
              <div key={f.label} className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-gray-500 mb-1.5 text-[11px]">
                  {f.icon} {f.label}
                </div>
                <p className={cn('text-xs font-semibold text-white capitalize truncate', f.mono && 'font-mono')}>{f.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MLM Tree */}
      <div className="rounded-card border border-emerald-500/20 bg-surface-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <GitBranch size={15} className="text-emerald-400" />
          <p className="text-sm font-semibold text-white">Binary / MLM Tree</p>
        </div>
        {treeLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
        ) : treeRoot ? (
          <div className="overflow-x-auto py-4">
            <TreeNode node={treeRoot as MLMNode} />
          </div>
        ) : (
          <div className="flex items-center justify-center py-10 text-gray-500 text-sm">
            No tree data available for this user.
          </div>
        )}
      </div>

      {/* Pair Logs */}
      <div className="rounded-card border border-emerald-500/20 bg-surface-card overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-emerald-500/20">
          <Layers size={15} className="text-emerald-400" />
          <p className="text-sm font-semibold text-white">Pair Logs</p>
          {pairs.length > 0 && (
            <span className="ml-auto rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
              {pairs.length} pairs
            </span>
          )}
        </div>

        {pairsLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
        ) : pairs.length === 0 ? (
          <div className="flex items-center justify-center py-10 text-gray-500 text-sm">No pair logs yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-emerald-500/[0.04] border-b border-emerald-500/20">
              <tr>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase">Pair #</th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase">Left Vol</th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase">Right Vol</th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase">Reward</th>
                <th className="px-5 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase flex items-center justify-end gap-1"><Clock size={10} /> Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {pairs.map((p, i) => (
                <tr key={i} className="hover:bg-emerald-500/[0.03] transition-colors">
                  <td className="px-5 py-3 text-gray-300 text-xs font-mono">#{p.pairNumber}</td>
                  <td className="px-4 py-3 text-right text-xs text-gray-300">${(p.leftVolume ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-xs text-gray-300">${(p.rightVolume ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-emerald-400">${(p.rewardEarned ?? 0).toLocaleString()}</td>
                  <td className="px-5 py-3 text-right text-[11px] text-gray-500">
                    {p.timestamp ? format(new Date(p.timestamp), 'MMM d, yyyy HH:mm') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}
