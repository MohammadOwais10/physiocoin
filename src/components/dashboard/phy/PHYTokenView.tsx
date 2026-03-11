'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, Coins, Lock, Unlock, RotateCcw, TrendingUp, Gift } from 'lucide-react';
import { cn } from '@/lib';
import { phyService } from '@/services/phy.service';
import { getApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { format } from 'date-fns';
import type { PHYStake, PHYReward } from '@/types/backend';

const stakeSchema = z.object({
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive(),
});
type StakeForm = z.infer<typeof stakeSchema>;

const withdrawSchema = z.object({
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive(),
  walletAddress: z.string().min(10).startsWith('0x'),
});
type WithdrawForm = z.infer<typeof withdrawSchema>;

export default function PHYTokenView() {
  const qc = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState<'portfolio' | 'stake' | 'rewards' | 'withdraw'>('portfolio');

  const { data: tokenInfoRes } = useQuery({
    queryKey: ['phy', 'token-info'],
    queryFn: () => phyService.getTokenInfo(),
    staleTime: 300_000,
  });

  const { data: portfolioRes, isLoading: portfolioLoading } = useQuery({
    queryKey: ['phy', 'portfolio'],
    queryFn: () => phyService.getPortfolio(),
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  const { data: stakesRes, isLoading: stakesLoading } = useQuery({
    queryKey: ['phy', 'stakes'],
    queryFn: () => phyService.getStakes(),
    enabled: isAuthenticated && tab === 'stake',
    staleTime: 30_000,
  });

  const { data: rewardsRes, isLoading: rewardsLoading } = useQuery({
    queryKey: ['phy', 'rewards'],
    queryFn: () => phyService.getRewards(),
    enabled: isAuthenticated && tab === 'rewards',
    staleTime: 30_000,
  });

  const stakeForm = useForm<StakeForm>({ resolver: zodResolver(stakeSchema) });
  const withdrawForm = useForm<WithdrawForm>({ resolver: zodResolver(withdrawSchema) });

  const stakeMutation = useMutation({
    mutationFn: phyService.stake,
    onSuccess: () => {
      toast.success('Tokens staked successfully!');
      stakeForm.reset();
      qc.invalidateQueries({ queryKey: ['phy'] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const withdrawMutation = useMutation({
    mutationFn: phyService.withdraw,
    onSuccess: () => {
      toast.success('Withdrawal request submitted!');
      withdrawForm.reset();
      qc.invalidateQueries({ queryKey: ['phy'] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const unlockMutation = useMutation({
    mutationFn: phyService.unlock,
    onSuccess: () => {
      toast.success('Tokens unlocked!');
      qc.invalidateQueries({ queryKey: ['phy'] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const restakeMutation = useMutation({
    mutationFn: phyService.restake,
    onSuccess: () => {
      toast.success('Rewards restaked!');
      qc.invalidateQueries({ queryKey: ['phy'] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  const tokenInfo = tokenInfoRes?.data;
  const portfolio = portfolioRes?.data;
  // getStakes returns { stakes: [], count } — array is nested under stakes
  const stakes: PHYStake[] = stakesRes?.data?.stakes ?? [];
  // getRewards returns { rewards: [], count, totalUnclaimed } — array is nested under rewards
  const rewards: PHYReward[] = rewardsRes?.data?.rewards ?? [];

  console.log("tokenInfo",tokenInfo)
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">PHY Token</h2>
        <p className="mt-1 text-sm text-gray-400">Manage your PHY token portfolio, staking and rewards</p>
      </div>

      {/* Token info banner */}
      {tokenInfo && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Token Name', value: tokenInfo.name || 'PHY Token' },
            { label: 'Symbol', value: tokenInfo.symbol || 'PHY' },
            { label: 'Current Price', value: `$${tokenInfo.price || tokenInfo.priceUSD || '0.00'}` },
            { label: 'Market Cap', value: `$${(tokenInfo.marketCap ?? 0).toLocaleString()}` },
            { label: 'Circulating Supply', value: (Number(tokenInfo.circulatingSupply) ?? 0).toLocaleString() },
            { label: 'Total Supply', value: (Number(tokenInfo.totalSupply) ?? 0).toLocaleString() },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4">
              <p className="text-xs text-gray-400">{s.label}</p>
              <p className="text-lg font-bold text-white mt-1">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-emerald-500/20 overflow-x-auto">
        {(['portfolio', 'stake', 'rewards', 'withdraw'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 text-sm font-medium capitalize whitespace-nowrap transition-colors border-b-2 -mb-px',
              tab === t ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-gray-400 hover:text-white',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Portfolio */}
      {tab === 'portfolio' && (
        <div>
          {portfolioLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-400" size={28} /></div>
          ) : portfolio ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Total PHY', value: (portfolio.totalTokens ?? 0).toLocaleString(), icon: <Coins size={16} />, accent: 'green' },
                { label: 'Staked', value: (portfolio.stakedTokens ?? 0).toLocaleString(), icon: <Lock size={16} />, accent: 'blue' },
                { label: 'Available', value: (portfolio.availableTokens ?? 0).toLocaleString(), icon: <Unlock size={16} />, accent: 'green' },
                { label: 'Total Value', value: `$${(portfolio.totalValueUSD ?? 0).toLocaleString()}`, icon: <TrendingUp size={16} />, accent: 'green' },
                { label: 'Staking Rewards', value: (portfolio.stakingRewards ?? 0).toLocaleString(), icon: <Gift size={16} />, accent: 'green' },
                { label: 'Unclaimed', value: (portfolio.unclaimedRewards ?? 0).toLocaleString(), icon: <Gift size={16} />, accent: 'yellow' },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-emerald-500/20 bg-surface-card p-5">
                  <div className="flex items-center gap-2 text-emerald-400 mb-1">{s.icon}<span className="text-xs text-gray-400">{s.label}</span></div>
                  <p className="text-2xl font-bold text-white">{s.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-12">No portfolio data. Purchase PHY tokens to get started.</div>
          )}
        </div>
      )}

      {/* Stake */}
      {tab === 'stake' && (
        <div className="space-y-6">
          {/* Stake form */}
          <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-6 max-w-md">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Lock size={18} className="text-emerald-400" />Stake PHY Tokens</h3>
            <p className="text-sm text-gray-400 mb-4">Lock PHY for 60 months to earn 3.3% every 2 months</p>
            <form onSubmit={stakeForm.handleSubmit((d) => stakeMutation.mutate(d))} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-300 mb-1.5 block">Amount (PHY)</label>
                <input
                  {...stakeForm.register('amount', { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full rounded-lg border border-emerald-500/30 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500"
                />
                {stakeForm.formState.errors.amount && (
                  <p className="mt-1 text-xs text-red-400">{stakeForm.formState.errors.amount.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={stakeMutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {stakeMutation.isPending && <Loader2 size={14} className="animate-spin" />}
                Stake Tokens
              </button>
            </form>
          </div>

          {/* Active stakes */}
          <div>
            <h3 className="text-base font-semibold text-white mb-3">Active Stakes</h3>
            {stakesLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
            ) : stakes.length === 0 ? (
              <div className="text-center text-gray-500 py-8 rounded-xl border border-emerald-500/20 bg-surface-card">No active stakes.</div>
            ) : (
              <div className="space-y-3">
                {stakes.map((s) => (
                  <div key={s._id} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <p className="font-semibold text-white">{s.amount.toLocaleString()} PHY staked</p>
                        <p className="text-xs text-gray-400 mt-0.5">Reward: {s.rewardRate}% every 2 months</p>
                        <p className="text-xs text-gray-400">Unlocks: {s.unlockAt ? format(new Date(s.unlockAt), 'MMM d, yyyy') : '—'}</p>
                        <p className="text-xs text-emerald-400 mt-1">Earned: {s.totalRewardEarned.toLocaleString()} PHY</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => restakeMutation.mutate(s._id)}
                          disabled={restakeMutation.isPending}
                          title="Restake rewards"
                          className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/10 transition disabled:opacity-50"
                        >
                          <RotateCcw size={12} />Restake
                        </button>
                        <button
                          onClick={() => unlockMutation.mutate(s._id)}
                          disabled={unlockMutation.isPending}
                          title="Unlock stake"
                          className="flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
                        >
                          <Unlock size={12} />Unlock
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rewards */}
      {tab === 'rewards' && (
        <div className="rounded-xl border border-emerald-500/20 bg-surface-card overflow-hidden">
          {rewardsLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-400" size={28} /></div>
          ) : rewards.length === 0 ? (
            <div className="text-center text-gray-500 py-12">No rewards yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Amount</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {rewards.map((r) => (
                  <tr key={r._id} className="hover:bg-white/5">
                    <td className="px-4 py-3 font-semibold text-emerald-400">{r.amount.toLocaleString()} PHY</td>
                    <td className="px-4 py-3 capitalize text-gray-300">{r.status}</td>
                    <td className="px-4 py-3 text-right text-gray-400">{r.rewardedAt ? format(new Date(r.rewardedAt), 'MMM d, yyyy') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Withdraw */}
      {tab === 'withdraw' && (
        <div className="rounded-xl border border-emerald-500/20 bg-surface-card p-6 max-w-md">
          <h3 className="text-lg font-semibold text-white mb-4">Withdraw PHY Tokens</h3>
          <form onSubmit={withdrawForm.handleSubmit((d) => withdrawMutation.mutate(d))} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-300 mb-1.5 block">Amount (PHY)</label>
              <input
                {...withdrawForm.register('amount', { valueAsNumber: true })}
                type="number" step="0.01" placeholder="0.00"
                className="w-full rounded-lg border border-emerald-500/30 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500"
              />
              {withdrawForm.formState.errors.amount && (
                <p className="mt-1 text-xs text-red-400">{withdrawForm.formState.errors.amount.message}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-300 mb-1.5 block">BSC Wallet Address</label>
              <input
                {...withdrawForm.register('walletAddress')}
                placeholder="0x..."
                className="w-full rounded-lg border border-emerald-500/30 bg-white/5 px-4 py-2.5 font-mono text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500"
              />
              {withdrawForm.formState.errors.walletAddress && (
                <p className="mt-1 text-xs text-red-400">{withdrawForm.formState.errors.walletAddress.message}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={withdrawMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {withdrawMutation.isPending && <Loader2 size={14} className="animate-spin" />}
              Request Withdrawal
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
