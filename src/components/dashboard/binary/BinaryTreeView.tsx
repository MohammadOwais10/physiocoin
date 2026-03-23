'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Loader2, Users, GitBranch, TrendingUp, ChevronDown,
  BarChart3, Layers, ArrowLeftRight, CheckCircle2, XCircle, Settings,
} from 'lucide-react';
import { cn } from '@/lib';
import { mlmService } from '@/services/mlm.service';
import { useAuth } from '@/context/AuthContext';
import { ReferralPositionManager } from './ReferralPositionManager';
import type { DirectPair, DirectPairUser, CurrentMonthPairs } from '@/types/backend';

// ── Design tokens per depth ────────────────────────────────────────────────────
const DEPTH_CONFIG = [
  { border: 'border-emerald-500',   bg: 'bg-emerald-500/10', accent: 'bg-emerald-500',   avatar: 'bg-emerald-500/25 text-emerald-200 border-emerald-500/60', badge: 'bg-emerald-500 text-white',        line: 'bg-emerald-500/60', dot: 'bg-emerald-400' },
  { border: 'border-sky-400/70',    bg: 'bg-sky-500/10',     accent: 'bg-sky-400',        avatar: 'bg-sky-500/20 text-sky-200 border-sky-400/50',            badge: 'bg-sky-500/25 text-sky-300',       line: 'bg-sky-500/50',    dot: 'bg-sky-400'    },
  { border: 'border-violet-400/60', bg: 'bg-violet-500/10',  accent: 'bg-violet-400',     avatar: 'bg-violet-500/20 text-violet-200 border-violet-400/50',   badge: 'bg-violet-500/20 text-violet-300', line: 'bg-violet-500/40', dot: 'bg-violet-400' },
  { border: 'border-amber-400/50',  bg: 'bg-amber-500/10',   accent: 'bg-amber-400',      avatar: 'bg-amber-500/20 text-amber-200 border-amber-400/40',      badge: 'bg-amber-500/20 text-amber-300',   line: 'bg-amber-500/35',  dot: 'bg-amber-400'  },
];

// ── Helpers ────────────────────────────────────────────────────────────────────
function getInitials(str: string): string {
  const base = str.includes('@') ? str.split('@')[0] : str;
  return base.split(/[\s._-]+/).map((w) => w[0]?.toUpperCase() ?? '').filter(Boolean).join('').slice(0, 2) || '?';
}

function nodeName(n: MLMTreeNode): string {
  return [n.firstName, n.lastName].filter(Boolean).join(' ') || n.email?.split('@')[0] || 'Unknown';
}

// ── Types ──────────────────────────────────────────────────────────────────────
interface MLMTreeNode {
  id?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  referralCode?: string;
  package?: string;
  investmentAmount?: number;
  isEmailVerified?: boolean;
  joinedDate?: string;
  position?: string;
  children?: MLMTreeNode[];
}

interface LevelData {
  count: number;
  members: { _id?: string; email: string; referralCode?: string; package?: string; investmentAmount?: number }[];
  percentage: number;
  totalInvestment: number;
  potentialIncome: number;
}

interface PairsData {
  debug?: string;
  currentMonth?: CurrentMonthPairs;
  history?: unknown[];
  totalPairsMatched: number;
  totalRewardsEarned: number;
  directPairs: DirectPair[];
}

// ── Empty Slot ─────────────────────────────────────────────────────────────────
function EmptySlot() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/10 bg-white/[0.015] w-[140px] py-5">
      <div className="h-10 w-10 rounded-full border border-dashed border-white/15 flex items-center justify-center">
        <span className="text-white/25 text-xl leading-none font-light">+</span>
      </div>
      <p className="text-[10px] font-semibold text-white/25 tracking-wide uppercase">Empty</p>
    </div>
  );
}

// ── Tree Node ─────────────────────────────────────────────────────────────────
function TreeNode({ node, depth = 0 }: { node: MLMTreeNode; depth?: number }) {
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

        {node.position && (
          <div className="mt-2 flex items-center justify-center">
            <div className={cn(
              'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 border text-[10px] font-semibold',
              `bg-gradient-to-r from-${c.accent.replace('bg-', '')}/30 to-${c.accent.replace('bg-', '')}/10 text-white/90 border-white/20`
            )}>
              <span className="text-lg">
                {node.position === 'root' ? '👑' : node.position === 'left' ? '' : ''}
              </span>
              <span className="uppercase tracking-wide">
                {node.position === 'root' ? 'Root' : node.position === 'left' ? 'Left' : 'Right'}
              </span>
            </div>
          </div>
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

// ── Levels Tab ─────────────────────────────────────────────────────────────────
function LevelsView({ data }: { data: Record<string, LevelData> }) {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="space-y-2">
      {Array.from({ length: 10 }, (_, i) => i + 1).map((lvl) => {
        const key = `level${lvl}`;
        const d = data[key];
        if (!d) return null;
        const isOpen = expanded === lvl;
        const isL1 = lvl === 1;

        return (
          <div
            key={lvl}
            className={cn(
              'rounded-xl border transition-all duration-200',
              isL1 ? 'border-emerald-500/40 bg-emerald-500/[0.06]' : 'border-emerald-500/15 bg-white/[0.02]',
            )}
          >
            {/* Header row */}
            <button
              onClick={() => setExpanded(isOpen ? null : lvl)}
              className="w-full flex items-center gap-4 px-4 py-3 text-left"
            >
              {/* Level badge */}
              <div className={cn(
                'shrink-0 h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold',
                isL1 ? 'bg-emerald-500 text-white' : 'bg-white/5 text-gray-300 border border-white/10',
              )}>
                L{lvl}
              </div>

              {/* Stats */}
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

              {/* Expand toggle */}
              {d.count > 0 && (
                <ChevronDown
                  size={14}
                  className={cn('shrink-0 text-gray-500 transition-transform duration-200', isOpen && 'rotate-180')}
                />
              )}
            </button>

            {/* Members list */}
            {isOpen && d.members.length > 0 && (
              <div className="border-t border-emerald-500/10 px-4 pb-3">
                <div className="mt-3 space-y-1.5 max-h-56 overflow-y-auto">
                  {d.members.map((m, idx) => (
                    <div key={m._id ?? idx} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.025] px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-gray-200 truncate">{m.email}</p>
                        {m.referralCode && (
                          <p className="text-[10px] font-mono text-gray-500">{m.referralCode}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {m.package && (
                          <span className="text-[10px] text-emerald-400 capitalize">{m.package}</span>
                        )}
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

// ── Pairs Tab ──────────────────────────────────────────────────────────────────
function PairsView({ data }: { data: PairsData }) {
  const cm = data.currentMonth;

  const pairUserLabel = (u?: DirectPairUser) => {
    if (!u) return '—';
    const name = [u.firstName, u.lastName].filter(Boolean).join(' ');
    return name || u.email?.split('@')[0] || '—';
  };

  return (
    <div className="space-y-5">
      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Pairs Matched', value: data.totalPairsMatched ?? 0, accent: 'emerald' },
          { label: 'Total Rewards Earned', value: `$${(data.totalRewardsEarned ?? 0).toLocaleString()}`, accent: 'emerald' },
          { label: 'Current L. Volume', value: `$${(cm?.leftVolume ?? 0).toLocaleString()}`, accent: 'sky' },
          { label: 'Current R. Volume', value: `$${(cm?.rightVolume ?? 0).toLocaleString()}`, accent: 'sky' },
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
          <div className="flex-1 rounded-xl border border-violet-500/20 bg-violet-500/[0.04] p-3 text-center">
            <p className="text-[10px] text-gray-500 uppercase tracking-wide">Carry Forward Right</p>
            <p className="text-base font-bold text-violet-400 mt-0.5">${(cm.carryForwardRight ?? 0).toLocaleString()}</p>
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
                      {p.leftUser?.email && (
                        <p className="text-[10px] text-gray-500 truncate max-w-[120px]">{p.leftUser.email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-gray-300">
                      ${(p.totalBusiness?.left ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-medium text-gray-200">{pairUserLabel(p.rightUser)}</p>
                      {p.rightUser?.email && (
                        <p className="text-[10px] text-gray-500 truncate max-w-[120px]">{p.rightUser.email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-xs text-gray-300">
                      ${(p.totalBusiness?.right ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {p.canMatch
                        ? <CheckCircle2 size={14} className="text-emerald-400 mx-auto" />
                        : <XCircle size={14} className="text-gray-600 mx-auto" />}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="text-[10px] text-gray-500">
                        <span className="text-sky-400">L${(p.remainingForNextPair?.left ?? 0).toLocaleString()}</span>
                        {' / '}
                        <span className="text-violet-400">R${(p.remainingForNextPair?.right ?? 0).toLocaleString()}</span>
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

// ── Main View ─────────────────────────────────────────────────────────────────
export default function BinaryTreeView() {
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState<'tree' | 'levels' | 'pairs' | 'positions'>('tree');

  const { data: treeRes, isLoading: treeLoading } = useQuery({
    queryKey: ['mlm', 'tree'],
    queryFn: () => mlmService.getTree(),
    enabled: isAuthenticated && tab === 'tree',
    staleTime: 60_000,
  });

  const { data: levelsRes, isLoading: levelsLoading } = useQuery({
    queryKey: ['mlm', 'levels'],
    queryFn: () => mlmService.getLevels(),
    enabled: isAuthenticated && tab === 'levels',
    staleTime: 60_000,
  });

  const { data: pairsRes, isLoading: pairsLoading, error: pairsError } = useQuery({
    queryKey: ['mlm', 'pairs'],
    queryFn: () => mlmService.getPairs(),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  const treeRoot = treeRes?.data as MLMTreeNode | undefined;
  const levelsData = levelsRes?.data as Record<string, LevelData> | undefined;
  
  // Handle both new and old API formats
  let pairsData: PairsData | undefined;
  if (pairsRes?.data?.data) {
    // New format: { success: true, data: { data: { ... } } }
    pairsData = pairsRes.data.data as PairsData;
  } else if (pairsRes?.data) {
    // Old format: { success: true, data: { ... } }
    pairsData = pairsRes.data as PairsData;
  }

  // Debug logging - can be removed once API is confirmed working
  if (process.env.NODE_ENV === 'development') {
    console.warn('pairsData:', pairsData);
    if (pairsError) {
      console.warn('pairsError:', pairsError);
    }
  }

  const isLoading = tab === 'tree' ? treeLoading : tab === 'levels' ? levelsLoading : tab === 'positions' ? false : pairsLoading;

  const TABS = [
    { key: 'tree' as const,     label: 'Referral Tree', icon: <GitBranch size={13} /> },
    { key: 'levels' as const,   label: 'Levels',        icon: <Layers size={13} /> },
    { key: 'pairs' as const,    label: 'Pairs',         icon: <BarChart3 size={13} /> },
    { key: 'positions' as const, label: 'Manage Positions', icon: <Settings size={13} /> },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">My Network</h2>
        <p className="mt-1 text-sm text-gray-400">Referral tree, level structure, and pair-matching overview</p>
      </div>

      {/* Quick stats from pairs */}
      {pairsData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Pairs',        value: pairsData.totalPairsMatched ?? 0,                           icon: <GitBranch size={15} /> },
            { label: 'Pair Rewards',       value: `$${(pairsData.totalRewardsEarned ?? 0).toLocaleString()}`, icon: <TrendingUp size={15} /> },
            { label: 'Left Volume',        value: `$${(pairsData.currentMonth?.leftVolume ?? 0).toLocaleString()}`, icon: <Users size={15} /> },
            { label: 'Right Volume',       value: `$${(pairsData.currentMonth?.rightVolume ?? 0).toLocaleString()}`, icon: <Users size={15} /> },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">{s.icon}<span className="text-xs text-gray-400">{s.label}</span></div>
              <p className="text-xl font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-emerald-500/20">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px',
              tab === t.key
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-gray-400 hover:text-white',
            )}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-emerald-400" size={28} />
        </div>
      ) : tab === 'tree' ? (
        <div className="overflow-x-auto rounded-xl border border-emerald-500/20 bg-surface-card p-8 min-h-64">
          {treeRoot ? (
            <TreeNode node={treeRoot} />
          ) : (
            <div className="text-center text-gray-500 py-12">
              No referral tree yet. Share your referral code to build your network.
            </div>
          )}
        </div>
      ) : tab === 'levels' ? (
        levelsData ? (
          <LevelsView data={levelsData} />
        ) : (
          <div className="text-center text-gray-500 py-12 rounded-xl border border-emerald-500/20 bg-surface-card">
            No level data available.
          </div>
        )
      ) : tab === 'positions' ? (
        <ReferralPositionManager />
      ) : pairsError ? (
        <div className="text-center text-red-500 py-12 rounded-xl border border-red-500/20 bg-red-500/[0.02]">
          <p className="text-sm font-medium">Error loading pairs data</p>
          <p className="text-xs text-red-400 mt-1">{pairsError.message || 'Unknown error'}</p>
        </div>
      ) : pairsData ? (
        <PairsView data={pairsData} />
      ) : (
        <div className="text-center text-gray-500 py-12 rounded-xl border border-emerald-500/20 bg-surface-card">
          No pairs data available.
        </div>
      )}
    </div>
  );
}
