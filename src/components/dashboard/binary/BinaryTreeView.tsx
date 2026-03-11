'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Users, GitBranch, TrendingUp, Clock } from 'lucide-react';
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

// ── Tree Node Renderer ─────────────────────────────────────────────────────────
function TreeNode({ node, depth = 0 }: { node: BinaryNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.left || node.right;

  return (
    <div className="flex flex-col items-center">
      {/* Node card */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'rounded-lg border px-4 py-2 text-center transition-all',
          depth === 0
            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
            : 'border-emerald-500/30 bg-surface-card hover:border-emerald-500/60 text-white',
        )}
      >
        <p className="text-xs font-semibold">{node.name || node.email}</p>
        {node.packageStatus && (
          <p className="text-[10px] text-emerald-400 capitalize">{node.packageStatus}</p>
        )}
        {node.investmentAmount != null && (
          <p className="text-[10px] text-gray-500">${node.investmentAmount.toLocaleString()}</p>
        )}
      </button>

      {/* Branch lines + children */}
      {hasChildren && open && (
        <div className="relative flex gap-8 mt-1 pt-4 before:absolute before:top-0 before:left-1/2 before:h-4 before:w-px before:bg-emerald-500/30">
          {[node.left, node.right].map((child, i) => (
            <div key={i} className="flex flex-col items-center relative">
              {/* Horizontal connector */}
              <div className={cn(
                'absolute top-0 h-px bg-emerald-500/30',
                i === 0 ? 'right-0 left-1/2' : 'left-0 right-1/2',
              )} />
              {child ? (
                <div className="mt-4">
                  <TreeNode node={child} depth={depth + 1} />
                </div>
              ) : (
                <div className="mt-4 rounded-lg border border-dashed border-emerald-500/20 px-4 py-2 text-xs text-gray-600">
                  {i === 0 ? 'Left' : 'Right'} — Empty
                </div>
              )}
            </div>
          ))}
        </div>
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

  const { data: matchingRes } = useQuery({
    queryKey: ['binary', 'matching-status'],
    queryFn: () => binaryService.getMatchingStatus(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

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
