'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { Loader2, Coins, Layers, Gift, Users, TrendingUp, RefreshCw, DollarSign, BarChart3, CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { phyService } from '@/services/phy.service';
import { getApiError } from '@/lib/api';

export default function AdminPHYView() {
  const { data: statsRes, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'phy', 'system-stats'],
    queryFn: () => phyService.getSystemStats(),
    staleTime: 60_000,
  });

  const calcMutation = useMutation({
    mutationFn: () => phyService.calculateRewards(),
    onSuccess: (res: any) => {
      toast.success(res?.message || 'Rewards calculated successfully');
      refetch();
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const stats = (statsRes as any)?.data ?? (statsRes as any);
  const wallet  = stats?.wallet  ?? {};
  const staking = stats?.staking ?? {};
  const rewards = stats?.rewards ?? {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">PHYC Token System</h1>
          <p className="text-sm text-gray-400 mt-0.5">Platform-wide PHYC token statistics</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-colors"
          >
            <RefreshCw size={12} /> Refresh
          </button>
          <button
            onClick={() => calcMutation.mutate()}
            disabled={calcMutation.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60"
          >
            {calcMutation.isPending ? <Loader2 size={13} className="animate-spin" /> : <BarChart3 size={13} />}
            Calculate Rewards
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-400" size={28} /></div>
      ) : error ? (
        <div className="flex flex-col items-center py-20 gap-3 text-red-400">
          <AlertTriangle size={28} />
          <p className="text-sm">{getApiError(error)}</p>
        </div>
      ) : (
        <>
          {/* Overview cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Total PHYC Users',     value: (stats?.totalUsers ?? 0).toLocaleString(),                       icon: <Users size={15} />,      color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { label: 'Total USD Value',      value: `$${(stats?.totalUSDValue ?? 0).toLocaleString()}`,              icon: <DollarSign size={15} />, color: 'text-sky-400',     bg: 'bg-sky-500/10'     },
              { label: 'Total PHYC Balance',    value: (wallet.totalBalance ?? 0).toLocaleString(),                     icon: <Coins size={15} />,      color: 'text-violet-400',  bg: 'bg-violet-500/10'  },
              { label: 'Total PHYC Purchased',  value: (wallet.totalPurchased ?? 0).toLocaleString(),                   icon: <TrendingUp size={15} />, color: 'text-amber-400',   bg: 'bg-amber-500/10'   },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-emerald-500/15 bg-surface-card p-4 flex items-center gap-3">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${s.bg} ${s.color}`}>{s.icon}</div>
                <div>
                  <p className="text-xs text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold text-white">{s.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Wallet Stats */}
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Coins size={15} className="text-emerald-400" />
              <p className="text-sm font-semibold text-white">Wallet Statistics</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Total Balance',       value: (wallet.totalBalance       ?? 0).toLocaleString() + ' PHYC' },
                { label: 'Total Staked',        value: (wallet.totalStaked        ?? 0).toLocaleString() + ' PHYC' },
                { label: 'Total Rewards',       value: (wallet.totalRewards       ?? 0).toLocaleString() + ' PHYC' },
                { label: 'Total Withdrawn',     value: (wallet.totalWithdrawn     ?? 0).toLocaleString() + ' PHYC' },
                { label: 'Total Purchased',     value: (wallet.totalPurchased     ?? 0).toLocaleString() + ' PHYC' },
                { label: 'Total Staked (ever)', value: (wallet.totalStakedAmount  ?? 0).toLocaleString() + ' PHYC' },
                { label: 'Total Rewards Earned',value: (wallet.totalRewardsEarned ?? 0).toLocaleString() + ' PHYC' },
                { label: 'PHYC Users',           value: (wallet.totalUsers         ?? 0).toLocaleString() },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.03] p-3">
                  <p className="text-[11px] text-gray-500 mb-1">{item.label}</p>
                  <p className="text-sm font-bold text-emerald-400">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Staking Stats */}
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Layers size={15} className="text-emerald-400" />
              <p className="text-sm font-semibold text-white">Staking Statistics</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'Total Staked',         value: (staking.totalStaked         ?? 0).toLocaleString() + ' PHYC', color: 'text-emerald-400' },
                { label: 'Active Stakes',         value: (staking.activeStakes        ?? 0).toLocaleString(),          color: 'text-sky-400'     },
                { label: 'Completed Stakes',      value: (staking.completedStakes     ?? 0).toLocaleString(),          color: 'text-gray-300'    },
                { label: 'Total Rewards',         value: (staking.totalRewards        ?? 0).toLocaleString() + ' PHYC', color: 'text-violet-400'  },
                { label: 'Auto-Restake Enabled',  value: (staking.autoRestakeEnabled  ?? 0).toLocaleString(),          color: 'text-amber-400'   },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.03] p-3">
                  <p className="text-[11px] text-gray-500 mb-1">{item.label}</p>
                  <p className={`text-sm font-bold ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Reward Stats */}
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Gift size={15} className="text-emerald-400" />
              <p className="text-sm font-semibold text-white">Reward Statistics</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'Total Rewards Issued',  value: (rewards.totalRewards   ?? 0).toLocaleString() + ' PHYC', color: 'text-emerald-400' },
                { label: 'Total Restaked',         value: (rewards.totalRestaked  ?? 0).toLocaleString() + ' PHYC', color: 'text-sky-400'     },
                { label: 'Total Withdrawn',        value: (rewards.totalWithdrawn ?? 0).toLocaleString() + ' PHYC', color: 'text-violet-400'  },
                { label: 'Reward Distributions',   value: (rewards.rewardCount    ?? 0).toLocaleString(),          color: 'text-gray-300'    },
                { label: 'Total USD Value',        value: `$${(rewards.totalUSDValue ?? 0).toLocaleString()}`,     color: 'text-amber-400'   },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-emerald-500/10 bg-emerald-500/[0.03] p-3">
                  <p className="text-[11px] text-gray-500 mb-1">{item.label}</p>
                  <p className={`text-sm font-bold ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
