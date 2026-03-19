'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import Link from 'next/link';
import { format } from 'date-fns';
import {
  ArrowLeft, User, GitBranch, Layers, Play, Loader2,
  AlertTriangle, ShieldCheck, Mail, Calendar, DollarSign,
  Package, Hash, CheckCircle2, XCircle, ChevronDown,
  TrendingUp, Wallet, CalendarDays, Users, Clock,
  BarChart3, Gift, X, History, Coins, Lock, Unlock,
  ArrowLeftRight,
} from 'lucide-react';
import type { GiftItem } from '@/types/backend';
import type { CurrentMonthPairs, DirectPair, DirectPairUser } from '@/types/backend';
import { cn } from '@/lib';
import { adminService } from '@/services/admin.service';
import { phyService } from '@/services/phy.service';
import { getApiError } from '@/lib/api';

const GIFT_TYPES = ['bonus', 'reward', 'promotion', 'custom'] as const;

/* ── Types ── */
interface AdminTreeResponse {
  user?: { _id?: string; email?: string; firstName?: string; lastName?: string; referralCode?: string; package?: string; investmentAmount?: number };
  tree?: MLMNode[];
}
interface UserDetail {
  _id: string; firstName: string; lastName: string; email: string;
  referralCode: string; role: string; isEmailVerified: boolean;
  isActive: boolean; package?: string; packageStatus?: string;
  investmentAmount?: number; monthlyCap?: number; createdAt: string;
  sponsorId?: { _id: string; email: string; referralCode: string } | null;
  directPairs?: Array<{
    pairNumber: number;
    leftUser: string;
    rightUser: string;
    leftBusiness: number;
    rightBusiness: number;
  }>;
}

interface PopulatedRef {
  _id?: string; email: string; referralCode?: string;
  package?: string; investmentAmount?: number;
}

interface MLMNode {
  id?: string; _id?: string;
  email?: string; referralCode?: string;
  firstName?: string; lastName?: string;
  package?: string; investmentAmount?: number;
  isEmailVerified?: boolean; joinedDate?: string;
  children?: MLMNode[];
}

interface LevelData {
  count: number;
  members: { _id?: string; email: string; referralCode?: string; package?: string; investmentAmount?: number }[];
  percentage: number;
  totalInvestment: number;
  potentialIncome: number;
}

interface PairsData {
  currentMonth?: CurrentMonthPairs;
  totalPairsMatched: number;
  totalRewardsEarned: number;
  directPairs: DirectPair[];
}

/* ── Design tokens (same as dashboard) ── */
const DEPTH_CONFIG = [
  { border: 'border-emerald-500',   bg: 'bg-emerald-500/10', accent: 'bg-emerald-500',   avatar: 'bg-emerald-500/25 text-emerald-200 border-emerald-500/60', badge: 'bg-emerald-500 text-white',        line: 'bg-emerald-500/60', dot: 'bg-emerald-400' },
  { border: 'border-sky-400/70',    bg: 'bg-sky-500/10',     accent: 'bg-sky-400',        avatar: 'bg-sky-500/20 text-sky-200 border-sky-400/50',            badge: 'bg-sky-500/25 text-sky-300',       line: 'bg-sky-500/50',    dot: 'bg-sky-400'    },
  { border: 'border-emerald-400/60', bg: 'bg-emerald-500/10',  accent: 'bg-emerald-400',     avatar: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',   badge: 'bg-emerald-500/20 text-emerald-300', line: 'bg-emerald-500/40', dot: 'bg-emerald-400' },
  { border: 'border-amber-400/50',  bg: 'bg-amber-500/10',   accent: 'bg-amber-400',      avatar: 'bg-amber-500/20 text-amber-200 border-amber-400/40',      badge: 'bg-amber-500/20 text-amber-300',   line: 'bg-amber-500/35',  dot: 'bg-amber-400'  },
];

function getInitials(str: string): string {
  const base = str.includes('@') ? str.split('@')[0] : str;
  return base.split(/[\s._-]+/).map((w) => w[0]?.toUpperCase() ?? '').filter(Boolean).join('').slice(0, 2) || '?';
}

function nodeName(n: MLMNode): string {
  return [n.firstName, n.lastName].filter(Boolean).join(' ') || n.email?.split('@')[0] || 'Unknown';
}
/** Replicate backend getPairDetails carry-forward logic on the frontend */
function computeDirectPairs(
  rawPairs: UserDetail['directPairs'],
  refLookup: Map<string, PopulatedRef>,
): DirectPair[] {
  if (!rawPairs?.length) return [];
  const result: DirectPair[] = [];
  let carryLeft = 0;
  let carryRight = 0;

  for (const pair of rawPairs) {
    const leftId  = pair.leftUser?.toString?.() ?? pair.leftUser;
    const rightId = pair.rightUser?.toString?.() ?? pair.rightUser;
    const lRef = refLookup.get(leftId);
    const rRef = refLookup.get(rightId);

    const makeUser = (ref: PopulatedRef | undefined, id: string): DirectPairUser | undefined =>
      ref
        ? { _id: id, id, email: ref.email, firstName: '', lastName: '', fullName: ref.email, investmentAmount: ref.investmentAmount ?? 0 }
        : undefined;

    const totalLeft  = (pair.leftBusiness  ?? 0) + carryLeft;
    const totalRight = (pair.rightBusiness ?? 0) + carryRight;
    const canMatch   = totalLeft >= 2000 && totalRight >= 2000;

    let pairsMatched = 0;
    let pairCarryLeft  = totalLeft;
    let pairCarryRight = totalRight;

    if (canMatch) {
      pairsMatched   = Math.floor(Math.min(totalLeft, totalRight) / 2000);
      const used     = pairsMatched * 2000;
      pairCarryLeft  = totalLeft  - used;
      pairCarryRight = totalRight - used;
    }
    carryLeft  = pairCarryLeft;
    carryRight = pairCarryRight;

    result.push({
      pairNumber: pair.pairNumber,
      leftUser:  makeUser(lRef, leftId),
      rightUser: makeUser(rRef, rightId),
      individualBusiness:     { left: pair.leftBusiness ?? 0, right: pair.rightBusiness ?? 0 },
      totalBusiness:          { left: totalLeft,  right: totalRight  },
      carryForwardFromPrevious: { left: totalLeft - (pair.leftBusiness ?? 0), right: totalRight - (pair.rightBusiness ?? 0) },
      pairsMatched,
      carryForwardFromThisPair: { left: pairCarryLeft, right: pairCarryRight },
      canMatch,
      remainingForNextPair: {
        left:  Math.max(0, 2000 - (totalLeft  % 2000 || 2000)),
        right: Math.max(0, 2000 - (totalRight % 2000 || 2000)),
      },
    });
  }
  return result;
}

/** Extract LevelData from tree (depth 1 = Level 1, etc.) */
function extractLevelsFromTree(root: MLMNode): Record<string, LevelData> {
  const levels: Record<string, LevelData> = {};
  const walk = (node: MLMNode, depth: number) => {
    if (depth > 0 && depth <= 10) {
      const key = `level${depth}`;
      const pct = depth === 1 ? 10 : 0.5;
      if (!levels[key]) levels[key] = { count: 0, members: [], percentage: pct, totalInvestment: 0, potentialIncome: 0 };
      levels[key].count += 1;
      levels[key].members.push({ _id: node.id ?? node._id, email: node.email ?? '', referralCode: node.referralCode, package: node.package, investmentAmount: node.investmentAmount });
      levels[key].totalInvestment += node.investmentAmount ?? 0;
      levels[key].potentialIncome = (levels[key].totalInvestment * pct) / 100;
    }
    for (const child of node.children ?? []) walk(child, depth + 1);
  };
  walk(root, 0);
  return levels;
}

/* ── Tree Node (identical to dashboard) ── */
function TreeNode({ node, depth = 0 }: { node: MLMNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const children = node.children ?? [];
  const hasChildren = children.length > 0;
  const c = DEPTH_CONFIG[Math.min(depth, DEPTH_CONFIG.length - 1)];
  const name = nodeName(node);
  const initials = getInitials(name);
  const n = children.length;

  return (
    <div className="flex flex-col items-center">
      {/* Card */}
      <div
        onClick={() => hasChildren && setOpen((o) => !o)}
        className={cn(
          'relative rounded-xl border-2 p-3 text-center transition-all duration-200 w-[148px] select-none',
          c.border, c.bg,
          depth === 0 && 'w-[164px] ring-4 ring-emerald-500/20 shadow-xl shadow-emerald-500/20',
          hasChildren && 'cursor-pointer hover:brightness-110 active:scale-95',
        )}
      >
        <div className={cn('absolute left-0 inset-y-3 w-1 rounded-r-full', c.accent)} />

        {/* Avatar */}
        <div className={cn(
          'mx-auto mb-2 rounded-full border-2 flex items-center justify-center font-bold',
          depth === 0 ? 'h-12 w-12 text-base' : 'h-10 w-10 text-sm',
          c.avatar,
        )}>
          {initials}
        </div>

        <p className="text-[11px] font-semibold text-white/90 truncate leading-snug">{name}</p>

        <div className={cn(
          'mx-auto mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase',
          c.badge,
        )}>
          {depth === 0 ? '★ YOU' : `L${depth}`}
        </div>

        {node.package && (
          <div className="mt-1.5 flex items-center justify-center gap-1">
            <div className={cn('h-1.5 w-1.5 rounded-full', c.dot)} />
            <span className="text-[10px] text-white/55 capitalize">{node.package}</span>
          </div>
        )}

        {node.investmentAmount != null && node.investmentAmount > 0 && (
          <p className="mt-0.5 text-[10px] text-white/30 font-mono">${node.investmentAmount.toLocaleString()}</p>
        )}

        {hasChildren && (
          <div className="mt-2 flex items-center justify-center gap-1">
            <span className="text-[10px] text-white/30">{n} ref{n !== 1 ? 's' : ''}</span>
            <ChevronDown size={11} className={cn('text-white/35 transition-transform duration-300', !open && '-rotate-180')} />
          </div>
        )}
      </div>

      {/* Connectors */}
      {hasChildren && open && (
        <>
          <div className={cn('w-0.5 h-10', c.line)} />
          <div className="relative flex">
            {n > 1 && (
              <div
                className={cn('absolute top-0 h-0.5 pointer-events-none', c.line)}
                style={{ left: `${50 / n}%`, right: `${50 / n}%` }}
              />
            )}
            {children.map((child, i) => (
              <div key={child.id ?? i} className="flex-1 flex flex-col items-center min-w-[180px]">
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

/* ── Levels View (identical to dashboard) ── */
function LevelsView({ data }: { data: Record<string, LevelData> }) {
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <div className="space-y-2">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => {
        const key = `level${lvl}`;
        const d = data[key];
        if (!d || d.count === 0) return null;
        const isOpen = expanded === lvl;
        const isL1 = lvl === 1;
        return (
          <div key={lvl} className={cn('rounded-xl border transition-all duration-200', isL1 ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-emerald-500/15 bg-white/[0.02]')}>
            <button onClick={() => setExpanded(isOpen ? null : lvl)} className="w-full flex items-center gap-4 px-4 py-3 text-left">
              <div className={cn('shrink-0 h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold', isL1 ? 'bg-emerald-500 text-white' : 'bg-white/5 text-gray-300 border border-white/10')}>
                L{lvl}
              </div>
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1 min-w-0">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wide">Members</p>
                  <p className="text-sm font-bold text-white">{d.count}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wide">Commission</p>
                  <p className={cn('text-sm font-bold', isL1 ? 'text-emerald-400' : 'text-sky-400')}>{d.percentage}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wide">Total Investment</p>
                  <p className="text-sm font-semibold text-gray-300">${(d.totalInvestment ?? 0).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wide">Potential Income</p>
                  <p className="text-sm font-semibold text-emerald-400">${(d.potentialIncome ?? 0).toFixed(2)}</p>
                </div>
              </div>
              {d.count > 0 && <ChevronDown size={14} className={cn('shrink-0 text-gray-500 transition-transform duration-200', isOpen && 'rotate-180')} />}
            </button>
            {isOpen && d.members.length > 0 && (
              <div className="border-t border-emerald-500/10 px-4 pb-3">
                <div className="mt-3 space-y-1.5 max-h-56 overflow-y-auto">
                  {d.members.map((m, idx) => (
                    <div key={m._id ?? idx} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.025] px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-200 truncate">{m.email}</p>
                        {m.referralCode && <p className="text-[10px] font-mono text-gray-500">{m.referralCode}</p>}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {m.package && <span className="text-[10px] text-emerald-400 capitalize">{m.package}</span>}
                        {m.investmentAmount != null && m.investmentAmount > 0 && (
                          <span className="text-[10px] text-gray-400 font-mono">${m.investmentAmount.toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
/* ── Pairs View (same structure as dashboard PairsView) ── */
function PairsView({ data }: { data: PairsData }) {
  const cm = data.currentMonth;
  const pairUserLabel = (u?: DirectPairUser) => {
    if (!u) return '—';
    return [u.firstName, u.lastName].filter(Boolean).join(' ') || u.fullName || u.email?.split('@')[0] || '—';
  };

  return (
    <div className="space-y-5">
      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Pairs Matched', value: data.totalPairsMatched ?? 0 },
          { label: 'Total Rewards Earned', value: `$${(data.totalRewardsEarned ?? 0).toLocaleString()}` },
          { label: 'Current L. Volume',    value: `$${(cm?.leftVolume ?? 0).toLocaleString()}` },
          { label: 'Current R. Volume',    value: `$${(cm?.rightVolume ?? 0).toLocaleString()}` },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">{s.label}</p>
            <p className="text-xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Carry forward */}
      {cm && (
        <div className="flex gap-4">
          <div className="flex-1 rounded-xl border border-sky-500/20 bg-sky-500/[0.04] p-3 text-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Carry Forward Left</p>
            <p className="text-base font-bold text-sky-400 mt-0.5">${(cm.carryForwardLeft ?? 0).toLocaleString()}</p>
          </div>
          <div className="flex-1 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3 text-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Carry Forward Right</p>
            <p className="text-base font-bold text-emerald-400 mt-0.5">${(cm.carryForwardRight ?? 0).toLocaleString()}</p>
          </div>
          <div className="flex-1 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.04] p-3 text-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Pairs This Month</p>
            <p className="text-base font-bold text-emerald-400 mt-0.5">{cm.matchedPairs ?? 0}</p>
          </div>
        </div>
      )}

      {/* Direct pairs table */}
      <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
        <div className="px-4 py-3 border-b border-emerald-500/20 flex items-center gap-2">
          <ArrowLeftRight size={14} className="text-emerald-400" />
          <p className="text-sm font-semibold text-white">Direct Pairs</p>
          <span className="ml-auto text-[10px] text-gray-500">{data.directPairs?.length ?? 0} pairs</span>
        </div>
        {!data.directPairs?.length ? (
          <div className="text-center text-gray-500 py-10 text-sm">No direct pairs yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[560px]">
              <thead className="border-b border-emerald-500/15 text-gray-500 text-[11px] uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">Left Member</th>
                  <th className="px-4 py-3 text-right">L. Business</th>
                  <th className="px-4 py-3 text-left">Right Member</th>
                  <th className="px-4 py-3 text-right">R. Business</th>
                  <th className="px-4 py-3 text-center">Can Match</th>
                  <th className="px-4 py-3 text-right">Remaining</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {data.directPairs.map((p, i) => (
                  <tr key={i} className="hover:bg-white/[0.03]">
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{p.pairNumber}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-gray-200">{pairUserLabel(p.leftUser)}</p>
                      {p.leftUser?.email && <p className="text-[10px] text-gray-500 truncate max-w-[120px]">{p.leftUser.email}</p>}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-gray-300">${(p.totalBusiness?.left ?? 0).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-gray-200">{pairUserLabel(p.rightUser)}</p>
                      {p.rightUser?.email && <p className="text-[10px] text-gray-500 truncate max-w-[120px]">{p.rightUser.email}</p>}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-gray-300">${(p.totalBusiness?.right ?? 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-center">
                      {p.canMatch
                        ? <CheckCircle2 size={14} className="text-emerald-400 mx-auto" />
                        : <XCircle size={14} className="text-gray-600 mx-auto" />}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="text-[10px] text-gray-500">
                        <span className="text-sky-400">L${(p.remainingForNextPair?.left ?? 0).toLocaleString()}</span>
                        {' / '}
                        <span className="text-emerald-400">R${(p.remainingForNextPair?.right ?? 0).toLocaleString()}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main ── */
export default function AdminUserDetailView({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<'tree' | 'levels' | 'pairs'>('tree');

  // Gift modal state
  const [showGift, setShowGift] = useState(false);
  const [giftAmount, setGiftAmount] = useState('');
  const [giftType, setGiftType] = useState<typeof GIFT_TYPES[number]>('bonus');
  const [giftMessage, setGiftMessage] = useState('');
  const [giftNotes, setGiftNotes] = useState('');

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

  const { data: phyStakesRes, isLoading: phyStakesLoading } = useQuery({
    queryKey: ['admin', 'phy-stakes', userId],
    queryFn: () => phyService.adminGetUserStakes(userId),
    staleTime: 60_000,
  });
  const { data: phyRewardsRes, isLoading: phyRewardsLoading } = useQuery({
    queryKey: ['admin', 'phy-rewards', userId],
    queryFn: () => phyService.adminGetUserRewards(userId),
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

  const giftMutation = useMutation({
    mutationFn: () =>
      adminService.sendGift({
        userId,
        amount: parseFloat(giftAmount),
        giftType,
        message: giftMessage || undefined,
        adminNotes: giftNotes || undefined,
      }),
    onSuccess: (res) => {
      toast.success(res.message || 'Gift sent successfully');
      setShowGift(false);
      setGiftAmount(''); setGiftType('bonus'); setGiftMessage(''); setGiftNotes('');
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

  const resData = userRes?.data as { user?: UserDetail & { directReferrals?: PopulatedRef[] }; wallet?: Record<string, number> } | undefined;
  const u = resData?.user ?? (userRes?.data as UserDetail & { directReferrals?: PopulatedRef[] } | undefined);
  const wallet = resData?.wallet ?? null;
  const directReferrals: PopulatedRef[] = u?.directReferrals ?? [];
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

  // Tree + levels
  // Admin API returns { user, tree: [children], levels } — construct root node
  const rawTree = treeRes?.data as AdminTreeResponse | undefined;
  const treeUser = rawTree?.user;
  const treeRoot: MLMNode | undefined = treeUser
    ? {
        id: treeUser._id,
        _id: treeUser._id,
        email: treeUser.email,
        firstName: treeUser.firstName,
        lastName: treeUser.lastName,
        referralCode: treeUser.referralCode,
        package: treeUser.package,
        investmentAmount: treeUser.investmentAmount,
        children: rawTree?.tree ?? [],
      }
    : undefined;
  const levelsData = treeRoot ? extractLevelsFromTree(treeRoot) : {};

  // Pairs — replicate getPairDetails logic using user.directPairs + directReferrals lookup
  // (same as backend: everything is computed from user.directPairs, not PairMatching model)
  const refLookup = new Map<string, PopulatedRef>();
  for (const ref of directReferrals) {
    const id = (ref as any)._id?.toString?.() ?? (ref as any)._id;
    if (id) refLookup.set(id, ref);
  }
  const computedDirectPairs = computeDirectPairs(u.directPairs, refLookup);

  // Derive summary stats from computed pairs (mirrors backend getPairDetails exactly)
  const totalPairsMatched  = computedDirectPairs.reduce((s, p) => s + p.pairsMatched, 0);
  const totalRewardsEarned = totalPairsMatched * 100;
  const lastPair           = computedDirectPairs[computedDirectPairs.length - 1];
  const pairsData: PairsData = {
    totalPairsMatched,
    totalRewardsEarned,
    currentMonth: {
      leftVolume:      computedDirectPairs.reduce((s, p) => s + p.individualBusiness.left,  0),
      rightVolume:     computedDirectPairs.reduce((s, p) => s + p.individualBusiness.right, 0),
      matchedPairs:    totalPairsMatched,
      carryForwardLeft:  lastPair?.carryForwardFromThisPair.left  ?? 0,
      carryForwardRight: lastPair?.carryForwardFromThisPair.right ?? 0,
    },
    directPairs: computedDirectPairs,
  };

  const TABS = [
    { key: 'tree'   as const, label: 'Referral Tree', icon: <GitBranch size={13} /> },
    { key: 'levels' as const, label: 'Levels',         icon: <Layers size={13} /> },
    { key: 'pairs'  as const, label: 'Pairs',           icon: <BarChart3 size={13} /> },
  ];

  return (
    <div className="space-y-6">

      {/* Back */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link href="/admin/users" className="flex items-center gap-1.5 rounded-badge border border-emerald-500/20 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors">
          <ArrowLeft size={12} /> Users
        </Link>
        <div className="h-4 w-px bg-white/10" />
        <p className="text-sm text-gray-400">User Detail</p>
      </div>

      {/* Profile card */}
      <div className="relative overflow-hidden rounded-card border border-emerald-500/20 bg-surface-card">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
        <div className="p-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-badge bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-lg font-bold text-emerald-400 shrink-0">{ini}</div>
              <div>
                <p className="text-xl font-bold text-white">{name}</p>
                <p className="text-sm text-gray-400 mt-0.5">{u.email}</p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium', u.isEmailVerified ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-red-500/30 bg-red-500/10 text-red-400')}>
                    {u.isEmailVerified ? <CheckCircle2 size={9} /> : <XCircle size={9} />}
                    {u.isEmailVerified ? 'Active' : 'Inactive'}
                  </span>
                  {u.role === 'admin' && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                      <ShieldCheck size={9} /> Admin
                    </span>
                  )}
                  {u.package && (
                    <span className="inline-flex rounded-badge border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 capitalize">{u.package}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowGift(true)}
                className="inline-flex items-center gap-2 rounded-badge bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                <Gift size={13} />
                Send Gift
              </button>
              <button
                onClick={() => distributeMutation.mutate()}
                disabled={distributeMutation.isPending}
                className="inline-flex items-center gap-2 rounded-badge bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-60"
              >
                {distributeMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
                Distribute Income
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-6">
            {[
              { label: 'Referral Code',  value: u.referralCode,                                                      icon: <Hash size={13} />,        mono: true  },
              { label: 'Package',        value: u.package ?? '—',                                                    icon: <Package size={13} />,     mono: false },
              { label: 'Investment',     value: `$${(u.investmentAmount ?? 0).toLocaleString()}`,                    icon: <DollarSign size={13} />,  mono: false },
              { label: 'Monthly Cap',    value: `$${(u.monthlyCap ?? 0).toLocaleString()}`,                          icon: <DollarSign size={13} />,  mono: false },
              { label: 'Email Verified', value: u.isEmailVerified ? 'Verified' : 'Not verified',                     icon: <Mail size={13} />,        mono: false },
              { label: 'Sponsor',        value: u.sponsorId?.email ?? 'None',                                        icon: <User size={13} />,        mono: false },
              { label: 'Joined',         value: u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—',   icon: <Calendar size={13} />,    mono: false },
              { label: 'Role',           value: u.role ?? 'user',                                                    icon: <ShieldCheck size={13} />, mono: false },
            ].map((f) => (
              <div key={f.label} className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-gray-500 mb-1.5 text-[11px]">{f.icon} {f.label}</div>
                <p className={cn('text-xs font-semibold text-white capitalize truncate', f.mono && 'font-mono')}>{f.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Wallet Balances */}
      <div className="rounded-card border border-emerald-500/20 bg-surface-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Wallet size={15} className="text-emerald-400" />
          <p className="text-sm font-semibold text-white">Wallet Balances</p>
        </div>
        {wallet == null ? (
          <p className="text-sm text-gray-500 text-center py-4">No wallet data</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: 'Total Earnings',       value: wallet?.totalEarnings,       icon: <TrendingUp size={14} /> },
              { label: 'Withdrawable',          value: wallet?.withdrawableBalance, icon: <Wallet size={14} /> },
              { label: 'Pair Matching Balance', value: wallet?.pairMatchingBalance, icon: <GitBranch size={14} /> },
              { label: 'Other Incomes',         value: wallet?.otherIncomesBalance, icon: <Users size={14} /> },
              { label: 'Pending Withdrawable',  value: wallet?.pendingWithdrawable, icon: <Clock size={14} /> },
              { label: 'Monthly Earnings',      value: wallet?.monthlyEarnings,     icon: <CalendarDays size={14} /> },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-gray-500 mb-1.5 text-[11px]">{item.icon} {item.label}</div>
                <p className="text-sm font-bold text-emerald-400">${(item.value ?? 0).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PHYC Staking */}
      {(() => {
        const phyData = (phyStakesRes as { data?: { stakes?: unknown[]; summary?: Record<string, number> } } | undefined)?.data;
        const stakes = (phyData?.stakes ?? []) as Array<Record<string, unknown>>;
        const summary = phyData?.summary ?? {};
        const rewardsData = (phyRewardsRes as { data?: { rewards?: unknown[]; summary?: Record<string, number> } } | undefined)?.data;
        const rewards = (rewardsData?.rewards ?? []) as Array<Record<string, unknown>>;
        const rewardSummary = rewardsData?.summary ?? {};
        const isLoading = phyStakesLoading || phyRewardsLoading;
        return (
          <div className="rounded-card border border-emerald-500/20 bg-surface-card overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-emerald-500/20">
              <Coins size={15} className="text-emerald-400" />
              <p className="text-sm font-semibold text-white">PHYC Token & Staking</p>
            </div>
            {isLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-400" size={22} /></div>
            ) : (
              <div className="p-5 space-y-5">
                {/* Summary stats */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {[
                    { label: 'Total Staked',     value: `${Number(summary.totalStaked ?? 0).toLocaleString()} PHYC` },
                    { label: 'Total Rewards',    value: `${Number(summary.totalRewards ?? rewardSummary.totalRewards ?? 0).toLocaleString()} PHYC` },
                    { label: 'Active Stakes',    value: String(summary.activeStakes ?? 0) },
                    { label: 'Unclaimed',        value: `${Number(rewardSummary.unclaimedRewards ?? 0).toLocaleString()} PHYC` },
                    { label: 'Claimed Rewards',  value: `${Number(rewardSummary.claimedRewards ?? 0).toLocaleString()} PHYC` },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.04] p-3">
                      <p className="text-[10px] text-gray-500 uppercase tracking-wide mb-1">{s.label}</p>
                      <p className="text-sm font-bold text-emerald-300">{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Stakes table */}
                {stakes.length > 0 && (
                  <div className="rounded-xl border border-emerald-500/15 overflow-hidden">
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-emerald-500/15 bg-emerald-500/[0.04]">
                      <Lock size={12} className="text-emerald-400" />
                      <p className="text-xs font-semibold text-gray-300">Stakes ({stakes.length})</p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm min-w-[520px]">
                        <thead className="border-b border-emerald-500/10 text-gray-500 text-[10px] uppercase">
                          <tr>
                            <th className="px-4 py-2.5 text-left">Amount</th>
                            <th className="px-4 py-2.5 text-center">Duration</th>
                            <th className="px-4 py-2.5 text-center">APY</th>
                            <th className="px-4 py-2.5 text-right">Earned</th>
                            <th className="px-4 py-2.5 text-center">Status</th>
                            <th className="px-4 py-2.5 text-right">Unlock Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-500/10">
                          {stakes.map((s, i) => (
                            <tr key={String(s.id ?? i)} className="hover:bg-emerald-500/[0.03]">
                              <td className="px-4 py-2.5 text-lefft text-xs font-semibold text-white">{Number(s.amount ?? 0).toLocaleString()} PHYC</td>
                              <td className="px-4 py-2.5 text-center text-xs text-gray-400">{String(s.duration ?? '—')}d</td>
                              <td className="px-4 py-2.5 text-center text-xs text-emerald-400">{String(s.apy ?? '—')}%</td>
                              <td className="px-4 py-2.5 text-right text-xs text-emerald-400">{Number(s.earnedRewards ?? 0).toLocaleString()} PHYC</td>
                              <td className="px-4 py-2.5 text-center">
                                <span className={`inline-flex items-center gap-1 text-[10px] rounded-full px-2 py-0.5 font-medium capitalize ${
                                  s.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' :
                                  s.status === 'completed' ? 'bg-sky-500/10 text-sky-400' :
                                  'bg-gray-500/10 text-gray-400'
                                }`}>
                                  {s.status === 'active' ? <Lock size={9} /> : <Unlock size={9} />}
                                  {String(s.status ?? '—')}
                                </span>
                              </td>
                              <td className="px-4 py-2.5 text-right text-xs text-gray-400">
                                {s.unlockDate ? format(new Date(String(s.unlockDate)), 'MMM d, yyyy') : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Rewards table */}
                {rewards.length > 0 && (
                  <div className="rounded-xl border border-emerald-500/15 overflow-hidden">
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-emerald-500/15 bg-emerald-500/[0.04]">
                      <TrendingUp size={12} className="text-emerald-400" />
                      <p className="text-xs font-semibold text-gray-300">Reward History ({rewards.length})</p>
                    </div>
                    <div className="divide-y divide-emerald-500/10 max-h-48 overflow-y-auto">
                      {rewards.map((r, i) => (
                        <div key={String(r.id ?? i)} className="flex items-center justify-between px-4 py-2.5 hover:bg-emerald-500/[0.03]">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] rounded-full px-2 py-0.5 font-medium capitalize ${
                              r.status === 'unclaimed' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-emerald-500/10 text-emerald-400'
                            }`}>{String(r.status ?? '—')}</span>
                            {!!r.stakingInfo && (
                              <span className="text-[10px] text-gray-500">
                                from {Number(((r.stakingInfo as Record<string, number>).amount) ?? 0).toLocaleString()} PHYC stake
                              </span>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-semibold text-emerald-300">+{Number(r.amount ?? 0).toLocaleString()} PHYC</p>
                            <p className="text-[10px] text-gray-500">{r.createdAt ? format(new Date(String(r.createdAt)), 'MMM d, yyyy') : '—'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {stakes.length === 0 && rewards.length === 0 && (
                  <p className="text-center text-gray-500 text-sm py-4">No PHYC staking activity yet.</p>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Direct Referrals */}
      <div className="rounded-card border border-emerald-500/20 bg-surface-card overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-emerald-500/20">
          <Users size={15} className="text-emerald-400" />
          <p className="text-sm font-semibold text-white">Direct Referrals ({directReferrals.length})</p>
        </div>
        {directReferrals.length === 0 ? (
          <div className="flex items-center justify-center py-10 text-gray-500 text-sm">No direct referrals yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-emerald-500/[0.04] border-b border-emerald-500/20">
              <tr>
                <th className="px-5 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase">Email</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase">Referral Code</th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold text-gray-500 uppercase">Package</th>
                <th className="px-4 py-3 text-right text-[11px] font-semibold text-gray-500 uppercase">Investment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {directReferrals.map((ref, i) => (
                <tr key={i} className="hover:bg-emerald-500/[0.03] transition-colors">
                  <td className="px-5 py-3 text-xs text-gray-300">{ref.email}</td>
                  <td className="px-4 py-3 text-xs font-mono text-gray-300">{ref.referralCode}</td>
                  <td className="px-4 py-3 text-xs text-gray-300 capitalize">{ref.package ?? '—'}</td>
                  <td className="px-4 py-3 text-right text-xs font-bold text-emerald-400">${(ref.investmentAmount ?? 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Network tabs: same as dashboard/tree */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-white">Network</h2>
          <p className="text-xs text-gray-500 mt-0.5">Referral tree, level structure, and pair-matching overview</p>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Pairs',  value: String(pairsData.totalPairsMatched),                              icon: <GitBranch size={15} /> },
            { label: 'Pair Rewards', value: `$${(pairsData.totalRewardsEarned).toLocaleString()}`,            icon: <TrendingUp size={15} /> },
            { label: 'Left Volume',  value: `$${(pairsData.currentMonth?.leftVolume ?? 0).toLocaleString()}`, icon: <Users size={15} /> },
            { label: 'Right Volume', value: `$${(pairsData.currentMonth?.rightVolume ?? 0).toLocaleString()}`,icon: <Users size={15} /> },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">{s.icon}<span className="text-xs text-gray-400">{s.label}</span></div>
              <p className="text-xl font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 border-b border-emerald-500/20">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px',
                tab === t.key ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-gray-400 hover:text-white',
              )}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'tree' ? (
          treeLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="animate-spin text-emerald-400" size={28} /></div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-emerald-500/20 bg-surface-card p-8 min-h-64">
              {treeRoot
                ? <TreeNode node={treeRoot} />
                : <div className="text-center text-gray-500 py-12">No referral tree yet.</div>}
            </div>
          )
        ) : tab === 'levels' ? (
          treeLoading ? (
            <div className="flex justify-center py-16"><Loader2 className="animate-spin text-emerald-400" size={28} /></div>
          ) : Object.keys(levelsData).length > 0 ? (
            <LevelsView data={levelsData} />
          ) : (
            <div className="text-center text-gray-500 py-12 rounded-xl border border-emerald-500/20 bg-surface-card">No level data available.</div>
          )
        ) : tab === 'pairs' ? (
            (
             <PairsView data={pairsData} />
          )
        ) : null}
      </div>

      {/* Send Gift Modal */}
      {showGift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-500/30 bg-surface-card p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Gift size={16} className="text-emerald-400" /> Send Gift to {name}
              </h2>
              <button
                onClick={() => { setShowGift(false); setGiftAmount(''); setGiftType('bonus'); setGiftMessage(''); setGiftNotes(''); }}
                className="text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Amount (USD) <span className="text-red-400">*</span></label>
                  <input
                    type="number"
                    min="0"
                    value={giftAmount}
                    onChange={(e) => setGiftAmount(e.target.value)}
                    placeholder="e.g. 100"
                    className="w-full rounded-lg border border-white/10 bg-white/5 text-sm text-white placeholder-gray-500 px-3 py-2 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">Gift Type</label>
                  <select
                    value={giftType}
                    onChange={(e) => setGiftType(e.target.value as typeof GIFT_TYPES[number])}
                    className="w-full rounded-lg border border-white/10 bg-surface-card text-sm text-white px-3 py-2 outline-none focus:border-emerald-500"
                  >
                    {GIFT_TYPES.map((t) => (
                      <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Message (optional)</label>
                <input
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Visible to the recipient"
                  className="w-full rounded-lg border border-white/10 bg-white/5 text-sm text-white placeholder-gray-500 px-3 py-2 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1.5 block">Admin Notes (optional)</label>
                <textarea
                  value={giftNotes}
                  onChange={(e) => setGiftNotes(e.target.value)}
                  placeholder="Internal notes — not visible to user"
                  rows={2}
                  className="w-full rounded-lg border border-white/10 bg-white/5 text-sm text-white placeholder-gray-500 px-3 py-2 outline-none focus:border-emerald-500 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={() => { setShowGift(false); setGiftAmount(''); setGiftType('bonus'); setGiftMessage(''); setGiftNotes(''); }}
                className="text-sm text-gray-400 hover:text-white border border-white/10 rounded-lg px-4 py-2 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => giftMutation.mutate()}
                disabled={!giftAmount || parseFloat(giftAmount) <= 0 || giftMutation.isPending}
                className="text-sm bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg px-4 py-2 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {giftMutation.isPending && <Loader2 size={14} className="animate-spin" />}
                Send Gift
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

