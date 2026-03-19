"use client";

import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib";
import { TrendingUp, Users, GitBranch, BarChart2, Clock, Wallet, Coins, Gift, History, Layers } from "lucide-react";
import { useWalletBalance } from "@/hooks/useBackendDashboard";
import { phyService } from "@/services/phy.service";
import { walletService } from "@/services/wallet.service";
import { mlmService } from "@/services/mlm.service";
import { useAuth } from "@/context/AuthContext";
import { format } from "date-fns";
import type { WalletHistoryItem, GiftItem } from "@/types/backend";

interface EarnCardProps {
  title: string;
  amount: string;
  usd: string;
  icon: React.ReactNode;
  accent?: "blue" | "green";
}

function EarnCard({ title, amount, usd, icon, accent = "blue" }: EarnCardProps) {
  const colors = {
    blue: "from-brand-blue/20 border-brand-blue/30 text-brand-blue bg-brand-blue/10",
    green: "from-emerald-500/20 border-emerald-500/30 text-emerald-400 bg-emerald-500/10",
  };
  const [gradient, border, iconColor, iconBg] = colors[accent].split(" ");
  return (
    <div className={cn("rounded-card p-[1px] bg-gradient-to-br to-transparent", gradient, border, "border")}>
      <div className="rounded-card bg-surface-card p-5 flex flex-col gap-3 h-full">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">{title}</p>
          <div className={cn("h-9 w-9 rounded-badge flex items-center justify-center", iconBg, iconColor)}>
            {icon}
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold text-white">{amount}</p>
          <p className="text-sm text-gray-500 mt-0.5">≈ {usd}</p>
        </div>
      </div>
    </div>
  );
}

export default function EarningPage() {
  const { isAuthenticated } = useAuth();
  const { data: walletData } = useWalletBalance();

  const { data: phyPortfolioRes } = useQuery({
    queryKey: ['phy', 'portfolio'],
    queryFn: () => phyService.getPortfolio(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const { data: walletHistoryRes } = useQuery({
    queryKey: ['wallet', 'history'],
    queryFn: () => walletService.getHistory(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const { data: pairsRes } = useQuery({
    queryKey: ['mlm', 'pairs'],
    queryFn: () => mlmService.getPairs(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const { data: giftsRes } = useQuery({
    queryKey: ['wallet', 'gifts'],
    queryFn: () => walletService.getGifts(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const { data: levelsRes } = useQuery({
    queryKey: ['mlm', 'levels'],
    queryFn: () => mlmService.getLevels(),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const w = walletData?.data;
  const phy = phyPortfolioRes?.data;
  const history: WalletHistoryItem[] = walletHistoryRes?.data ?? [];
  const gifts: GiftItem[] = giftsRes?.data ?? [];
  
  const pairsData = pairsRes?.data;
  const totalPairsMatched = pairsData?.totalPairsMatched ?? 0;
  const totalPairRewards = pairsData?.totalRewardsEarned ?? 0;
  const carryForwardLeft = pairsData?.currentMonth?.carryForwardLeft ?? 0;
  const carryForwardRight = pairsData?.currentMonth?.carryForwardRight ?? 0;
  const levelsData = levelsRes?.data;
  const levelRows = levelsData
    ? Array.from({ length: 10 }, (_, i) => {
        const key = `level${i + 1}`;
        const lv = (levelsData as Record<string, { count: number; members: { investmentAmount?: number }[] }>)[key] ?? { count: 0, members: [] };
        return { level: i + 1, count: lv.count };
      }).filter((lv) => lv.count > 0)
    : [];
  const totalLevelMembers = levelRows.reduce((s, lv) => s + lv.count, 0);
  const activeLevels = levelRows.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-4xl text-white font-bold">Earnings</h1>
        <p className="text-gray-400 mt-1 text-sm">Track your earnings and rewards.</p>
      </div>

      {/* Platform Earnings */}
      {w && (
        <>
           {/* Monthly Cap */}
          {w.monthlyCap && w.package.monthlyCap > 0 && (
            <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-300">Monthly Cap Progress</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 capitalize">{w.package.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${
                    w.monthlyCap.status === 'reached'
                      ? 'border-red-400/30 bg-red-400/10 text-red-400'
                      : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400'
                  }`}>
                    {w.monthlyCap.status === 'reached' ? 'Cap reached' : 'Available'}
                  </span>
                </div>
              </div>
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(w.monthlyCap.percentage, 100)}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-gray-400">
                <span>${(w.monthlyCap.used ?? 0).toLocaleString()} used</span>
                <span>${(w.monthlyCap.remaining ?? 0).toLocaleString()} remaining</span>
                <span>${(w.monthlyCap.limit ?? 0).toLocaleString()} cap</span>
              </div>
            </div>
          )}
          
          <div>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Platform Earnings (USDT)</h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'Total Earnings', value: `$${(w.totalEarnings ?? 0).toFixed(2)}`, icon: <TrendingUp size={16} />, color: 'text-emerald-400' },
                { label: 'Pair Matching', value: `$${(w.pairMatchingBalance ?? 0).toFixed(2)}`, icon: <GitBranch size={16} />, color: 'text-emerald-400' },
                { label: 'Other Income', value: `$${(w.otherIncomesBalance ?? 0).toFixed(2)}`, icon: <Users size={16} />, color: 'text-emerald-400' },
                { label: 'Withdrawable', value: `$${(w.withdrawableBalance ?? 0).toFixed(2)}`, icon: <BarChart2 size={16} />, color: 'text-emerald-400' },
                { label: 'Pending Withdrawable', value: `$${(w.pendingWithdrawable ?? 0).toFixed(2)}`, icon: <Clock size={16} />, color: 'text-yellow-400' },
                { label: 'Reward Balance', value: `$${(w.rewardBalance ?? 0).toFixed(2)}`, icon: <Wallet size={16} />, color: 'text-emerald-400' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center gap-3">
                  <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center bg-emerald-500/10 shrink-0', s.color)}>
                    {s.icon}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className="text-lg font-bold text-white">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

       
        </>
      )}

      {/* PHYC Staking Rewards */}
      {phy && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">PHYC Staking Rewards</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { label: 'Reward Balance', value: `${(phy.rewardBalance ?? 0).toLocaleString()} PHYC`, icon: <Gift size={16} /> },
              { label: 'Total Rewards Earned', value: `${(phy.totalRewards ?? 0).toLocaleString()} PHYC`, icon: <TrendingUp size={16} /> },
              // { label: 'Unclaimed Rewards', value: `${(phy.rewardSummary?.unclaimedRewards ?? 0).toLocaleString()} PHYC`, icon: <Coins size={16} /> },
              { label: 'Staked Balance', value: `${(phy.stakedBalance ?? 0).toLocaleString()} PHYC`, icon: <Wallet size={16} /> },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-emerald-500/10 text-emerald-400 shrink-0">
                  {s.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-base font-bold text-white">{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pair Matching Summary */}
      {(totalPairsMatched > 0 || totalPairRewards > 0) && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Pair Matching Summary</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Total Pairs Matched', value: totalPairsMatched.toLocaleString(), icon: <GitBranch size={16} /> },
              { label: 'Total Pair Rewards', value: `$${(totalPairRewards ?? 0).toFixed(2)}`, icon: <TrendingUp size={16} /> },
              { label: 'Carry Forward Left', value: `$${(carryForwardLeft ?? 0).toLocaleString()}`, icon: <BarChart2 size={16} /> },
              { label: 'Carry Forward Right', value: `$${(carryForwardRight ?? 0).toLocaleString()}`, icon: <BarChart2 size={16} /> },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-emerald-500/10 text-emerald-400 shrink-0">
                  {s.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-base font-bold text-white">{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Level Income Summary */}
      {activeLevels > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Level Income Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Active Levels', value: `${activeLevels} / 10`, icon: <Layers size={16} /> },
              { label: 'Total Level Members', value: totalLevelMembers.toLocaleString(), icon: <Users size={16} /> },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg flex items-center justify-center bg-emerald-500/10 text-emerald-400 shrink-0">
                  {s.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-base font-bold text-white">{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gift Income History */}
      {gifts.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
            <Gift size={14} /> Gift Income
          </h2>
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
            <div className="divide-y divide-emerald-500/10">
              {gifts.slice(0, 10).map((g) => (
                <div key={g._id} className="flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors">
                  <div>
                    <p className="text-sm text-white capitalize">{g.giftType} Gift</p>
                    {g.message && <p className="text-xs text-gray-500 mt-0.5">{g.message}</p>}
                    <span className={`inline-block mt-0.5 text-xs rounded-full px-2 py-0.5 ${
                      g.status === 'processed' ? 'bg-emerald-500/10 text-emerald-400' :
                      g.status === 'pending'   ? 'bg-yellow-500/10 text-yellow-400' :
                                                  'bg-red-500/10 text-red-400'
                    }`}>{g.status}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-400">+${g.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{g.createdAt ? format(new Date(g.createdAt), 'MMM d, yyyy') : '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Transaction History */}
      {history.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
            <History size={14} /> Recent Earnings History
          </h2>
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
            <div className="divide-y divide-emerald-500/10">
              {history.slice(0, 8).map((tx) => (
                <div key={tx._id} className="flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors">
                  <div>
                    <p className="text-sm text-white capitalize">{tx.type?.replace(/_/g, ' ') ?? '—'}</p>
                    {tx.description && <p className="text-xs text-gray-500 mt-0.5">{tx.description}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-emerald-400">+${(tx.amount ?? 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">{tx.createdAt ? format(new Date(tx.createdAt), 'MMM d, yyyy') : '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
