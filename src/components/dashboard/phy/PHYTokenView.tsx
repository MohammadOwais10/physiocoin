'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2, Coins, Lock, Unlock, RotateCcw, TrendingUp, Gift, Wallet, DollarSign, CheckCircle2, History } from 'lucide-react';
import { cn } from '@/lib';
import { phyService } from '@/services/phy.service';
import { getApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useWalletBalance } from '@/hooks/useBackendDashboard';
import { format } from 'date-fns';
import type { PHYStake, PHYReward } from '@/types/backend';
import { useAppKitAccount, useAppKit, useAppKitProvider } from '@reown/appkit/react';
import { useWriteContract, useWaitForTransactionReceipt, useChainId } from 'wagmi';
import { parseUnits } from 'viem';
import { bsc, bscTestnet } from '@reown/appkit/networks';

const COMPANY_WALLET = (process.env.NEXT_PUBLIC_COMPANY_WALLET ||
  '0x196F73655f0FAD29a0EB938c826539560530b32B') as `0x${string}`;

const USDT_CONTRACT = (process.env.NEXT_PUBLIC_USDT_CONTRACT ||
  '0x1F71139BACbf9Ab15d239342f7783C69951736f7') as `0x${string}`;

const ERC20_ABI = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;

const stakeSchema = z.object({
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive(),
});
type StakeForm = z.infer<typeof stakeSchema>;

const withdrawSchema = z.object({
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive(),
  walletAddress: z.string().min(10).startsWith('0x'),
  withdrawalType: z.enum(['balance', 'rewards']).default('rewards'),
});
type WithdrawForm = z.infer<typeof withdrawSchema>;

const buyTokensSchema = z.object({
  amount: z.number({ invalid_type_error: 'Enter a valid amount' }).positive(),
  useFullBalance: z.boolean(),
});
type BuyTokensForm = z.infer<typeof buyTokensSchema>;

export default function PHYTokenView() {
  const qc = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [tab, setTab] = useState<'portfolio' | 'buy' | 'stake' | 'rewards' | 'withdraw'>('portfolio');

  // Wallet / on-chain state
  const { address, isConnected } = useAppKitAccount();
  const { open } = useAppKit();
  const { walletProvider } = useAppKitProvider<{
    request: (args: { method: string; params?: unknown }) => Promise<unknown>;
  }>('eip155');
  const chainId = useChainId();
  const networkName = chainId === bscTestnet.id ? 'BSC Testnet' : chainId === bsc.id ? 'BSC Mainnet' : `Chain ${chainId}`;
  const [usdtInputAmount, setUsdtInputAmount] = useState('');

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
    enabled: isAuthenticated && (tab === 'stake' || tab === 'buy'),
    staleTime: 30_000,
  });

  const { data: rewardsRes, isLoading: rewardsLoading } = useQuery({
    queryKey: ['phy', 'rewards'],
    queryFn: () => phyService.getRewards(),
    enabled: isAuthenticated && tab === 'rewards',
    staleTime: 30_000,
  });

  // MLM wallet balance — shown in buy tab so user knows how much they can spend
  const { data: walletRes, isLoading: walletLoading } = useWalletBalance();

  const stakeForm = useForm<StakeForm>({ resolver: zodResolver(stakeSchema) });
  const withdrawForm = useForm<WithdrawForm>({ resolver: zodResolver(withdrawSchema) });
  const buyTokensForm = useForm<BuyTokensForm>({ resolver: zodResolver(buyTokensSchema) });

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

  const buyTokensMutation = useMutation({
    mutationFn: phyService.buyTokens,
    onSuccess: () => {
      toast.success('Tokens purchased successfully!');
      buyTokensForm.reset();
      qc.invalidateQueries({ queryKey: ['phy'] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  // wagmi — write USDT transfer on-chain
  const {
    writeContract,
    data: txHashFromWrite,
    isPending: isSending,
    reset: resetWrite,
    error: writeError,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    data: receipt,
  } = useWaitForTransactionReceipt({ hash: txHashFromWrite, confirmations: 1 });

  // Backend mutation for /phy/buy-from-usdt
  const buyUSDTMutation = useMutation({
    mutationFn: phyService.buyUSDT,
    onSuccess: () => {
      toast.success('PHYC tokens purchased with USDT!');
      setUsdtInputAmount('');
      resetWrite();
      qc.invalidateQueries({ queryKey: ['phy'] });
    },
    onError: (err) => toast.error(getApiError(err)),
  });

  // Auto-submit to backend once on-chain tx confirms
  useEffect(() => {
    if (isConfirmed && receipt && address) {
      buyUSDTMutation.mutate({
        txHash: receipt.transactionHash,
        tokenContract: USDT_CONTRACT,
        senderAddress: address,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConfirmed]);

  // Show wallet errors
  useEffect(() => {
    if (writeError) {
      const msg = (writeError as unknown as { shortMessage?: string }).shortMessage || writeError.message || 'Transaction failed';
      toast.error(msg);
    }
  }, [writeError]);

  const tokenInfo = tokenInfoRes?.data;
  const portfolio = portfolioRes?.data;
  const mlmWallet = walletRes?.data;
  const stakes: PHYStake[] = (() => {
    if (Array.isArray(stakesRes?.data?.stakes?.stakes)) {
      return stakesRes.data.stakes.stakes;
    }
    if (Array.isArray(stakesRes?.data?.stakes)) {
      return stakesRes.data.stakes;
    }
    if (Array.isArray(stakesRes?.data)) {
      return stakesRes.data;
    }
    return [];
  })();
  const rewards: PHYReward[] = rewardsRes?.data?.rewards ?? [];

  // Send USDT on-chain (same flow as package purchase)
  const handleSendUSDT = async () => {
    if (!isConnected || !address) { open(); return; }
    const amt = parseFloat(usdtInputAmount);
    if (isNaN(amt) || amt <= 0) { toast.error('Enter a valid amount'); return; }

    if (walletProvider) {
      try {
        await walletProvider.request({
          method: 'wallet_watchAsset',
          params: { type: 'ERC20', options: { address: USDT_CONTRACT, symbol: 'USDT', decimals: 18 } } as never,
        });
      } catch { /* ignore — some wallets don't support this */ }
    }

    writeContract({
      address: USDT_CONTRACT,
      abi: ERC20_ABI,
      functionName: 'transfer',
      args: [COMPANY_WALLET, parseUnits(usdtInputAmount, 18)],
    });
  };

  const isUSDTProcessing = isSending || isConfirming || buyUSDTMutation.isPending;
  const usdtStatusLabel = isSending
    ? 'Waiting for wallet approval…'
    : isConfirming
    ? 'Confirming on-chain…'
    : buyUSDTMutation.isPending
    ? 'Crediting PHYC tokens…'
    : null;

  return (
    <div className="space-y-6">
      <div className="relative">
        <div className="relative bg-surface-card border border-emerald-500/20 rounded-3xl p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-800">
              <Coins size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">PHYC Token</h2>
              <p className="text-sm text-gray-400">Manage your PHYC token portfolio, staking and rewards</p>
            </div>
          </div>
        </div>
      </div>

      {/* Token info banner */}
      {tokenInfo && (
        <div className="relative">
          <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-emerald-500/20">
                <TrendingUp size={16} className="text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Token Information</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'Token Name', value: tokenInfo.name || 'PHYC Token' },
                { label: 'Symbol', value: tokenInfo.symbol || 'PHYC' },
                { label: 'Current Price', value: `$${tokenInfo.price || tokenInfo.priceUSD || '0.00'}` },
                { label: 'Market Cap', value: `$${(tokenInfo.marketCap ?? 0).toLocaleString()}` },
                { label: 'Circulating Supply', value: (Number(tokenInfo.circulatingSupply) ?? 0).toLocaleString() },
                { label: 'Total Supply', value: (Number(tokenInfo.totalSupply) ?? 0).toLocaleString() },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
                  <p className="text-xs text-gray-400 mb-1">{s.label}</p>
                  <p className="text-lg font-bold text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Wallet Information — always visible */}
      <div className="relative">
        <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-emerald-500/20">
              <Wallet size={18} className="text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Wallet Information</h3>
          </div>
          {walletLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
          ) : mlmWallet ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
                <p className="text-xs text-gray-400 mb-1">Withdrawable Balance</p>
                <p className="text-lg font-bold text-emerald-400">${(mlmWallet.withdrawableBalance ?? 0).toLocaleString()}</p>
              </div>
              <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
                <p className="text-xs text-gray-400 mb-1">Total Earnings</p>
                <p className="text-lg font-bold text-v-400">${(mlmWallet.totalEarnings ?? 0).toLocaleString()}</p>
              </div>
              <div className="rounded-xl border border-amber-500/15 bg-amber-500/5 p-4">
                <p className="text-xs text-gray-400 mb-1">Pending Withdrawable</p>
                <p className="text-lg font-bold text-amber-400">${(mlmWallet.pendingWithdrawable ?? 0).toLocaleString()}</p>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">No wallet information available.</div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-1">
        <div className="flex gap-1 overflow-x-auto">
          {(['portfolio', 'buy', 'stake', 'rewards', 'withdraw'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'flex-1 px-4 py-2.5 text-sm font-medium capitalize whitespace-nowrap transition-all duration-200 rounded-xl',
                tab === t 
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-800 text-white shadow-lg shadow-emerald-500/25' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Portfolio */}
      {tab === 'portfolio' && (
        <div className="relative">
          <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 rounded-xl bg-emerald-500/20">
                <Coins size={16} className="text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Portfolio Overview</h3>
            </div>
            {portfolioLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-400" size={28} /></div>
            ) : portfolio ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { label: 'Total PHYC', value: (portfolio.totalValue ?? 0).toLocaleString(), icon: <Coins size={16} />, accent: 'emerald' },
                  { label: 'Staked', value: (portfolio.stakedBalance ?? 0).toLocaleString(), icon: <Lock size={16} />, accent: 'emerald' },
                  { label: 'Available', value: (portfolio.balance ?? 0).toLocaleString(), icon: <Unlock size={16} />, accent: 'emerald' },
                  { label: 'Total Value (USD)', value: `$${(portfolio.usdValue ?? 0).toLocaleString()}`, icon: <TrendingUp size={16} />, accent: 'emerald' },
                  { label: 'Reward Balance', value: (portfolio.rewardBalance ?? 0).toLocaleString(), icon: <Gift size={16} />, accent: 'amber' },
                  { label: 'Unclaimed Rewards', value: (portfolio.rewardSummary?.unclaimedRewards ?? 0).toLocaleString(), icon: <Gift size={16} />, accent: 'yellow' },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`p-1.5 rounded-lg bg-${s.accent}-500/20 text-${s.accent}-400`}>
                        {s.icon}
                      </div>
                      <span className="text-xs text-gray-400">{s.label}</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{s.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">No portfolio data. Purchase PHYC tokens to get started.</div>
            )}
          </div>
        </div>
      )}

      {/* Buy */}
      {tab === 'buy' && (
        <div className="space-y-6">
          {/* Two buy forms side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Buy with Balance */}
            <div className="relative">
              <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 rounded-xl bg-emerald-500/20">
                    <DollarSign size={18} className="text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Buy PHYC Tokens</h3>
                </div>
                <p className="text-sm text-gray-400 mb-4">Purchase PHYC tokens using your wallet balance</p>
                <form onSubmit={buyTokensForm.handleSubmit((d) => buyTokensMutation.mutate(d))} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-1.5 block">Amount (USD)</label>
                    <input
                      {...buyTokensForm.register('amount', { valueAsNumber: true })}
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                  className="w-full rounded-lg border border-emerald-500/30 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500"
                    />
                    {buyTokensForm.formState.errors.amount && (
                      <p className="mt-1 text-xs text-red-400">{buyTokensForm.formState.errors.amount.message}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      {...buyTokensForm.register('useFullBalance')}
                      type="checkbox"
                      id="useFullBalance"
                      className="rounded border-emerald-500/30 bg-white/5 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0"
                    />
                    <label htmlFor="useFullBalance" className="text-sm text-gray-300">Use full balance</label>
                  </div>
                  <button
                    type="submit"
                    disabled={buyTokensMutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {buyTokensMutation.isPending && <Loader2 size={14} className="animate-spin" />}
                    Buy Tokens
                  </button>
                </form>
              </div>
            </div>

            {/* Buy with USDT — real on-chain flow */}
            <div className="relative">
              <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 rounded-xl bg-emerald-500/20">
                    <Coins size={18} className="text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Buy with USDT</h3>
                </div>
                <p className="text-sm text-gray-400 mb-4">
                  Send USDT on BSC to receive PHYC tokens at the current price.
                </p>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-300 mb-1.5 block">Amount (USDT)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={usdtInputAmount}
                        onChange={(e) => setUsdtInputAmount(e.target.value)}
                        placeholder="0.00"
                        disabled={isUSDTProcessing}
                    className="w-full rounded-lg border border-emerald-500/30 bg-white/5 pl-7 pr-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-emerald-500 disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                    {tokenInfo?.price && usdtInputAmount && parseFloat(usdtInputAmount) > 0 && (
                  <p className="mt-1 text-xs text-emerald-400">
                        ≈ {(parseFloat(usdtInputAmount) / tokenInfo.price).toLocaleString()} PHYC
                      </p>
                    )}
                  </div>
              <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3 text-xs text-gray-300 space-y-1.5">
                <p className="font-semibold text-yellow-400 mb-1">Transaction details</p>
                     <div className="space-y-1.5">
                      <div className="flex justify-between gap-2">
                        <span className="text-gray-400 shrink-0">To:</span>
                        <span className="font-mono text-white break-all text-right">{COMPANY_WALLET}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-gray-400 shrink-0">Contract:</span>
                        <span className="font-mono text-white break-all text-right">{USDT_CONTRACT}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Network:</span>
                        <span className="text-white">{networkName}</span>
                      </div>
                      {isConnected && address && (
                        <div className="flex justify-between gap-2">
                          <span className="text-gray-400 shrink-0">From:</span>
                          <span className="font-mono text-white break-all text-right">{address}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {usdtStatusLabel && (
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                      <Loader2 size={14} className="animate-spin" />{usdtStatusLabel}
                    </div>
                  )}
                  {isConfirmed && !buyUSDTMutation.isPending && (
                    <div className="flex items-center gap-2 text-sm text-emerald-400">
                      <CheckCircle2 size={14} />Transaction confirmed! PHYC tokens are being credited…
                    </div>
                  )}
                  {!isConnected ? (
                    <button
                      onClick={() => open()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-2.5 text-sm font-semibold text-white"
                    >
                      <Wallet size={14} /> Connect Wallet
                    </button>
                  ) : (
                    <button
                      onClick={handleSendUSDT}
                      disabled={isUSDTProcessing || !usdtInputAmount || parseFloat(usdtInputAmount) <= 0}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-2.5 text-sm font-semibold text-white disabled:opacity-50 hover:opacity-90 transition"
                    >
                      {isUSDTProcessing ? <Loader2 size={14} className="animate-spin" /> : <Coins size={14} />}
                      {isUSDTProcessing ? 'Processing…' : 'Send USDT & Get PHYC'}
                    </button>
                  )}
                  <p className="text-center text-xs text-gray-500">
                    PHYC tokens are credited automatically after on-chain confirmation.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Buy History */}
          <div className="relative">
            <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-xl bg-emerald-500/20">
                  <History size={16} className="text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Buy History</h3>
              </div>
              {stakesLoading ? (
                <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
              ) : stakes.length === 0 ? (
                <div className="text-center text-gray-500 py-10">No purchase history yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[500px]">
                    <thead className="border-b border-emerald-500/20 text-gray-400 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3 text-left">PHYC Amount</th>
                        <th className="px-4 py-3 text-right">USD Value</th>
                        <th className="px-4 py-3 text-center">Lock Period</th>
                        <th className="px-4 py-3 text-center">Status</th>
                        <th className="px-4 py-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-emerald-500/10">
                      {stakes.map((s) => (
                        <tr key={s.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-4 py-3 font-semibold text-emerald-400">
                            {(s.amount ?? 0).toLocaleString()} PHYC
                          </td>
                          <td className="px-4 py-3 text-right text-white">
                            ${(s.usdValue ?? 0).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-center text-gray-300">{s.duration ?? s.lockPeriod}mo</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium border ${
                              s.status === 'completed' || s.isCompleted
                                ? 'border-gray-500/30 bg-gray-500/10 text-gray-400'
                                : s.status === 'unlocked' || s.isUnlocked
                                ? 'border-yellow-400/30 bg-yellow-400/10 text-yellow-400'
                                : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-400'
                            }`}>
                              {s.status === 'completed' || s.isCompleted ? 'Completed' : s.status === 'unlocked' || s.isUnlocked ? 'Unlocked' : 'Active'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-gray-400 text-xs">
                            {s.createdAt ? format(new Date(s.createdAt), 'MMM d, yyyy') : s.startDate ? format(new Date(s.startDate), 'MMM d, yyyy') : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stake */}
      {tab === 'stake' && (
        <div className="space-y-6">
          {/* Stake form */}
          <div className="relative">
            <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6 max-w-md">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-xl bg-emerald-500/20">
                  <Lock size={18} className="text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Stake PHYC Tokens</h3>
              </div>
              <p className="text-sm text-gray-400 mb-4">Lock PHYC for 60 months to earn 3.3% every 2 months</p>
              <form onSubmit={stakeForm.handleSubmit((d) => stakeMutation.mutate(d))} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-1.5 block">Amount (PHYC)</label>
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
          </div>

          {/* Active stakes */}
          <div className="relative">
            <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-xl bg-emerald-500/20">
                  <Coins size={16} className="text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-white">Active Stakes</h3>
              </div>
              {stakesLoading ? (
                <div className="flex justify-center py-8"><Loader2 className="animate-spin text-emerald-400" size={24} /></div>
              ) : stakes.length === 0 ? (
              <div className="text-center text-gray-500 py-8 rounded-xl border border-emerald-500/20 bg-surface-card">No active stakes.</div>
              ) : (
                <div className="space-y-3">
                  {stakes.map((s) => (
                  <div key={s.id} className="rounded-xl border border-emerald-500/20 bg-surface-card p-4">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div>
                          <p className="font-semibold text-white">{(s.amount ?? 0).toLocaleString()} PHYC staked</p>
                          <p className="text-xs text-gray-400 mt-0.5">Reward: {s.apy ?? s.rewardRate}% every 2 months · {s.duration ?? s.lockPeriod}mo lock</p>
                          <p className="text-xs text-gray-400">Unlocks: {s.unlockDate ? format(new Date(s.unlockDate), 'MMM d, yyyy') : s.endDate ? format(new Date(s.endDate), 'MMM d, yyyy') : '—'}</p>
                          <p className="text-xs text-emerald-400 mt-1">Earned: {(s.earnedRewards ?? s.totalRewards ?? 0).toLocaleString()} PHYC</p>
                          {(s.isUnlocked || s.status === 'unlocked') && <p className="text-xs text-yellow-400 mt-0.5">Ready to unlock</p>}
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <button
                            onClick={() => restakeMutation.mutate(s.id)}
                            disabled={restakeMutation.isPending}
                            title="Restake rewards"
                            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/10 transition disabled:opacity-50"
                          >
                            <RotateCcw size={12} />Restake
                          </button>
                          <button
                            onClick={() => unlockMutation.mutate(s.id)}
                            disabled={unlockMutation.isPending || !s.isUnlocked}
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
        </div>
      )}

      {/* Rewards */}
      {tab === 'rewards' && (
        <div className="relative">
          <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-emerald-500/20">
                <Gift size={16} className="text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Rewards History</h3>
            </div>
            {rewardsLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="animate-spin text-emerald-400" size={28} /></div>
            ) : rewards.length === 0 ? (
              <div className="text-center text-gray-500 py-12">No rewards yet.</div>
            ) : (
              <div className="overflow-x-auto">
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
                      <tr key={r.id} className="hover:bg-white/5">
                        <td className="px-4 py-3 font-semibold text-emerald-400">{(r.rewardAmount ?? 0).toLocaleString()} PHYC</td>
                        <td className="px-4 py-3 capitalize text-gray-300">
                          {r.restaked ? 'Restaked' : r.withdrawn ? 'Withdrawn' : 'Unclaimed'}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-400">{r.rewardDate ? format(new Date(r.rewardDate), 'MMM d, yyyy') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Withdraw */}
      {tab === 'withdraw' && (
        <div className="relative">
        <div className="relative bg-surface-card border border-emerald-500/20 rounded-2xl p-6 max-w-md">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-emerald-500/20">
                <Wallet size={18} className="text-emerald-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Withdraw PHYC Tokens</h3>
            </div>
            <form onSubmit={withdrawForm.handleSubmit((d) => withdrawMutation.mutate(d))} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-300 mb-1.5 block">Amount (PHYC)</label>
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
        </div>
      )}
    </div>
  );
}
