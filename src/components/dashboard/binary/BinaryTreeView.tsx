'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Users, GitBranch, TrendingUp, Clock, ChevronDown } from 'lucide-react';
import { cn } from '@/lib';
import { binaryService } from '@/services/binary.service';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';
import type { BinaryNode, TeamMember, PairHistoryItem, BinaryMatchingStatus, BinaryTeamStats } from '@/types/backend';

// Normalize backend tree node { id, name, email, investment, left, right }
// into the BinaryNode shape { _id, name, email, investmentAmount, left, right }
type RawNode = {
  id?: string;
  name?: string;
  email?: string;
  investment?: number;
  left?: RawNode | null;
  right?: RawNode | null;
};
function normalizeNode(raw: RawNode | null | undefined): BinaryNode | null {
  if (!raw) return null;
  return {
    _id: raw.id ?? '',
    name: raw.name,
    email: raw.email ?? '',
    investmentAmount: raw.investment,
    left: normalizeNode(raw.left),
    right: normalizeNode(raw.right),
  };
}

// ── Design tokens per depth level ─────────────────────────────────────────────
const DEPTH_CONFIG = [
  { border: 'border-emerald-500',    bg: 'bg-emerald-500/10', accent: 'bg-emerald-500',    avatar: 'bg-emerald-500/25 text-emerald-200 border-emerald-500/60', badge: 'bg-emerald-500 text-white',          line: 'bg-emerald-500/60', dot: 'bg-emerald-400' },
  { border: 'border-sky-400/70',     bg: 'bg-sky-500/10',     accent: 'bg-sky-400',        avatar: 'bg-sky-500/20 text-sky-200 border-sky-400/50',            badge: 'bg-sky-500/25 text-sky-300',         line: 'bg-sky-500/50',     dot: 'bg-sky-400'     },
  { border: 'border-violet-400/60',  bg: 'bg-violet-500/10',  accent: 'bg-violet-400',     avatar: 'bg-violet-500/20 text-violet-200 border-violet-400/50',   badge: 'bg-violet-500/20 text-violet-300',   line: 'bg-violet-500/40',  dot: 'bg-violet-400'  },
  { border: 'border-amber-400/50',   bg: 'bg-amber-500/10',   accent: 'bg-amber-400',      avatar: 'bg-amber-500/20 text-amber-200 border-amber-400/40',      badge: 'bg-amber-500/20 text-amber-300',     line: 'bg-amber-500/35',   dot: 'bg-amber-400'   },
];

function getInitials(str: string): string {
  const base = str.includes('@') ? str.split('@')[0] : str;
  return base.split(/[\s._-]+/).map((w) => w[0]?.toUpperCase() ?? '').filter(Boolean).join('').slice(0, 2) || '?';
}

function EmptySlot({ label }: { label: string }) {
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

// ── Tree Node Renderer ─────────────────────────────────────────────────────────
// Layout principle:
//   • Each child column is flex-1 (equal width) → left center = 25%, right center = 75%
//   • Horizontal bridge: absolute left-1/4 right-1/4  (exactly spans the two centers)
//   • Stems are w-0.5 (2 px) for visibility
//   • All badges/chevrons are INSIDE the card — no floating elements that clash with lines
function TreeNode({ node, depth = 0 }: { node: BinaryNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = !!(node.left || node.right);

  const c = DEPTH_CONFIG[Math.min(depth, DEPTH_CONFIG.length - 1)];
  const initials = getInitials(node.name || node.email || '?');

  return (
    <div className="flex flex-col items-center">

      {/* ── Node card ── */}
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
        <p className="text-[11px] font-semibold text-white/90 truncate leading-snug">
          {node.name || node.email?.split('@')[0] || 'Unknown'}
        </p>

        {/* Role badge — inside card, no overflow */}
        <div className={cn(
          'mx-auto mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase',
          c.badge,
        )}>
          {depth === 0 ? '★ YOU' : `L${depth}`}
        </div>

        {/* Package status */}
        {node.packageStatus && (
          <div className="mt-1.5 flex items-center justify-center gap-1">
            <div className={cn('h-1.5 w-1.5 rounded-full', c.dot)} />
            <span className="text-[10px] text-white/55 capitalize">{node.packageStatus}</span>
          </div>
        )}

        {/* Investment */}
        {node.investmentAmount != null && node.investmentAmount > 0 && (
          <p className="mt-0.5 text-[10px] text-white/30 font-mono">${node.investmentAmount.toLocaleString()}</p>
        )}

        {/* Expand / collapse — inside card at bottom, no clash with lines */}
        {hasChildren && (
          <div className="mt-2 flex justify-center">
            <ChevronDown
              size={13}
              className={cn('text-white/35 transition-transform duration-300', !open && '-rotate-180')}
            />
          </div>
        )}
      </div>

      {/* ── Connectors + children ── */}
      {hasChildren && open && (
        <>
          {/* Vertical stem: card → bridge */}
          <div className={cn('w-0.5 h-10', c.line)} />

          {/* Children row */}
          <div className="relative flex">
            {/* Horizontal bridge: left-1/4 → right-1/4 (= center of each flex-1 column) */}
            <div className={cn('absolute top-0 left-1/4 right-1/4 h-0.5 pointer-events-none', c.line)} />

            {[node.left, node.right].map((child, i) => (
              /* flex-1 forces equal columns: left center=25%, right center=75% — matches bridge above */
              <div key={i} className="flex-1 flex flex-col items-center min-w-[180px]">
                {/* Vertical drop: bridge → child */}
                <div className={cn('w-0.5 h-10', c.line)} />

                {child
                  ? <TreeNode node={child} depth={depth + 1} />
                  : <EmptySlot label={i === 0 ? 'Left' : 'Right'} />
                }
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Main View ─────────────────────────────────────────────────────────────────
export default function BinaryTreeView() {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<'tree' | 'team' | 'pairs'>('tree');
  const [teamPage] = useState(1);
  const [pairsPage] = useState(1);

  // /binary/team → getTeamStructure → { user, tree: {id,name,...,left,right}, statistics: {leftTeamSize,...} }
  const { data: teamStructureRes, isLoading: treeLoading } = useQuery({
    queryKey: ['binary', 'team'],
    queryFn: () => binaryService.getTeam(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  console.log("teamStructureRes",teamStructureRes)
  const { data: matchingRes } = useQuery({
    queryKey: ['binary', 'matching-status'],
    queryFn: () => binaryService.getMatchingStatus(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  console.log("matchingRes",matchingRes)
  const { data: teamRes, isLoading: teamLoading } = useQuery({
    queryKey: ['binary', 'team-members', teamPage],
    queryFn: () => binaryService.getTeamMembers(teamPage),
    enabled: isAuthenticated && activeTab === 'team',
    staleTime: 60_000,
  });

  const { data: pairsRes, isLoading: pairsLoading } = useQuery({
    queryKey: ['binary', 'pair-history', pairsPage],
    queryFn: () => binaryService.getPairHistory(pairsPage),
    enabled: isAuthenticated && activeTab === 'pairs',
    staleTime: 30_000,
  });

  const matching: BinaryMatchingStatus | undefined = matchingRes?.data;
  // statistics contains leftTeamSize, rightTeamSize etc.
  const teamStats: BinaryTeamStats | undefined = teamStructureRes?.data?.statistics;
  // tree is the recursive { id, name, email, investment, left, right } structure
  const treeRoot: BinaryNode | null = normalizeNode(teamStructureRes?.data?.tree ?? null);
  // getTeamMembersPaginated returns { members: [], pagination: {} }
  const teamMembers: TeamMember[] = teamRes?.data?.members ?? [];
  // getPairHistory returns { history: [], count } or plain array
  const pairs: PairHistoryItem[] = pairsRes?.data?.history ?? (Array.isArray(pairsRes?.data) ? pairsRes.data : []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Binary Team Tree</h2>
        <p className="mt-1 text-sm text-gray-400">Your downline structure and pair-matching history</p>
      </div>

      {/* Stats row */}
      {(teamStats || matching) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Left Team', value: teamStats?.leftTeamSize ?? '—', icon: <Users size={16} /> },
            { label: 'Right Team', value: teamStats?.rightTeamSize ?? '—', icon: <Users size={16} /> },
            { label: 'Total Pairs', value: matching?.totalPairsMatched ?? '—', icon: <GitBranch size={16} /> },
            { label: 'Pair Income', value: `$${(matching?.totalRewardsEarned ?? 0).toLocaleString()}`, icon: <TrendingUp size={16} /> },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">{s.icon}<span className="text-xs text-gray-400">{s.label}</span></div>
              <p className="text-xl font-bold text-white">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-emerald-500/20">
        {(['tree', 'team', 'pairs'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
              activeTab === tab
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-gray-400 hover:text-white',
            )}
          >
            {tab === 'tree' ? 'Visual Tree' : tab === 'team' ? 'Team Members' : 'Pair History'}
          </button>
        ))}
      </div>

      {/* Tree view */}
      {activeTab === 'tree' && (
        <div className="overflow-x-auto rounded-xl border border-emerald-500/20 bg-surface-card p-8 min-h-64">
          {treeLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-emerald-400" size={28} />
            </div>
          ) : treeRoot ? (
            <TreeNode node={treeRoot} />
          ) : (
            <div className="text-center text-gray-500 py-12">No tree data. Purchase a package to activate your position.</div>
          )}
        </div>
      )}

      {/* Team members */}
      {activeTab === 'team' && (
        <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
          {teamLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-emerald-400" size={28} />
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="text-center text-gray-500 py-12">No team members yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Member</th>
                  <th className="px-4 py-3 text-left">Position</th>
                  <th className="px-4 py-3 text-left">Package</th>
                  <th className="px-4 py-3 text-right">Investment</th>
                  <th className="px-4 py-3 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {teamMembers.map((m) => (
                  <tr key={m._id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">
                        {[m.firstName, m.lastName].filter(Boolean).join(' ') || m.email}
                      </p>
                      <p className="text-gray-500 text-xs">{m.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-300">{m.pairPosition ?? '—'}</td>
                    <td className="px-4 py-3 text-emerald-400 capitalize">{m.packageStatus ?? '—'}</td>
                    <td className="px-4 py-3 text-right text-white">${(m.investmentAmount ?? 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-400">{m.createdAt ? format(new Date(m.createdAt), 'MMM d, yyyy') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Pair history */}
      {activeTab === 'pairs' && (
        <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
          {pairsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-emerald-400" size={28} />
            </div>
          ) : pairs.length === 0 ? (
            <div className="text-center text-gray-500 py-12">No pair matches yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Pair #</th>
                  <th className="px-4 py-3 text-right">Left Vol</th>
                  <th className="px-4 py-3 text-right">Right Vol</th>
                  <th className="px-4 py-3 text-right">Reward</th>
                  <th className="px-4 py-3 text-right flex items-center justify-end gap-1"><Clock size={12} />Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {pairs.map((p, i) => (
                  <tr key={`${p.pairNumber}-${i}`} className="hover:bg-white/5">
                    <td className="px-4 py-3 text-gray-300 text-xs">#{p.pairNumber}</td>
                    <td className="px-4 py-3 text-right text-gray-300 text-xs">${p.leftVolume.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-300 text-xs">${p.rightVolume.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-emerald-400 font-semibold">${p.rewardEarned.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-gray-400">{p.timestamp ? format(new Date(p.timestamp), 'MMM d, yyyy') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
