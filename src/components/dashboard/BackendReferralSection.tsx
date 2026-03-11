'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2, Users, ChevronRight } from 'lucide-react';
import { mlmService } from '@/services/mlm.service';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';
import type { DirectReferral } from '@/types/backend';

// /api/mlm/levels returns { level1: { count, members[] }, level2: ... }
interface LevelRow {
  level: number;
  count: number;
  totalInvestment: number;
  members: { investmentAmount?: number }[];
}

export default function BackendReferralSection() {
  const { isAuthenticated, user } = useAuth();

  const { data: levelsRes, isLoading: levelsLoading } = useQuery({
    queryKey: ['mlm', 'levels'],
    queryFn: () => mlmService.getLevels(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const { data: directRes, isLoading: directLoading } = useQuery({
    queryKey: ['mlm', 'direct-referrals'],
    queryFn: () => mlmService.getDirectReferrals(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  if (!isAuthenticated) return null;

  // Backend returns { level1: { count, members[] }, level2: ... } — convert to array
  const levels: LevelRow[] = levelsRes?.data
    ? Array.from({ length: 10 }, (_, i) => {
        const key = `level${i + 1}`;
        const lv = (levelsRes.data as Record<string, { count: number; members: { investmentAmount?: number }[] }>)[key] ?? { count: 0, members: [] };
        const totalInvestment = lv.members.reduce((s, m) => s + (m.investmentAmount ?? 0), 0);
        return { level: i + 1, count: lv.count, members: lv.members, totalInvestment };
      }).filter((lv) => lv.count > 0)
    : [];

  // Backend returns { directReferrals: [], count, totalDirectVolume, ... }
  const directs: DirectReferral[] = directRes?.data?.directReferrals ?? [];

  return (
    <div className="mt-10 space-y-8">
      {/* Referral link */}
      {user?.referralCode && (
        <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-5">
          <p className="text-sm text-gray-400 mb-2">Your Referral Code</p>
          <div className="flex items-center gap-3">
            <code className="flex-1 rounded-lg bg-white/5 px-4 py-2 text-sm font-mono text-emerald-400 border border-emerald-500/20">
              {user.referralCode}
            </code>
            <button
              onClick={() => {
                const url = `${window.location.origin}/signup?ref=${user.referralCode}`;
                navigator.clipboard.writeText(url);
              }}
              className="rounded-lg border border-emerald-500/30 px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 transition"
            >
              Copy Link
            </button>
          </div>
        </div>
      )}

      {/* 10-Level income table */}
      <div>
        <h3 className="text-xl font-bold text-white mb-4">Level Income (10 Levels)</h3>
        {levelsLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
        ) : levels.length === 0 ? (
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-6 text-center text-gray-500">
            No level data yet. Invite members to start earning level income.
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Level</th>
                  <th className="px-4 py-3 text-right">Members</th>
                  <th className="px-4 py-3 text-right">Total Investment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {levels.map((lv) => (
                  <tr key={lv.level} className="hover:bg-white/5">
                    <td className="px-4 py-3 font-semibold text-white flex items-center gap-2">
                      <ChevronRight size={14} className="text-emerald-400" />
                      Level {lv.level}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-300">{lv.count}</td>
                    <td className="px-4 py-3 text-right text-gray-300">${lv.totalInvestment.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Direct referrals from backend */}
      <div>
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users size={20} className="text-emerald-400" />
          Direct Referrals ({directs.length})
        </h3>
        {directLoading ? (
          <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
        ) : directs.length === 0 ? (
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-6 text-center text-gray-500">
            No direct referrals yet.
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Member</th>
                  <th className="px-4 py-3 text-left">Package</th>
                  <th className="px-4 py-3 text-right">Investment</th>
                  <th className="px-4 py-3 text-right">Status</th>
                  <th className="px-4 py-3 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {directs.map((d) => (
                  <tr key={d._id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">
                        {[d.firstName, d.lastName].filter(Boolean).join(' ') || d.email}
                      </p>
                      <p className="text-xs text-gray-500">{d.email}</p>
                    </td>
                    <td className="px-4 py-3 text-emerald-400 capitalize">{d.package ?? '—'}</td>
                    <td className="px-4 py-3 text-right text-gray-300">${(d.investmentAmount ?? 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${d.isActive !== false ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {d.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-400">
                      {d.createdAt ? format(new Date(d.createdAt), 'MMM d, yyyy') : '—'}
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
