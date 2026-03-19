'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Wallet, ArrowDownUp,
  Copy, Check, ExternalLink, Loader2,
  Shield, Lock, Clock, TrendingUp, ArrowRight,
  Zap, Globe,
} from 'lucide-react';
import { useAppKitAccount, useAppKit, useAppKitNetwork } from '@reown/appkit/react';
import {
  useAccount,
  useBlockNumber,
  useReadContract,
  useReadContracts,
  useWriteContract,
} from 'wagmi';
import {
  Address,
  erc20Abi,
  formatEther,
  parseEther,
  parseUnits,
  zeroAddress,
} from 'viem';
import { useQueryClient } from '@tanstack/react-query';
import {
  ICOContractAddress,
  TokenContractAddress,
  iocConfig,
  tokenConfig,
} from '@/constants/contract';
import { IcoABI } from '@/app/ABI/IcoABI';
import useCheckAllowance from '@/hooks/useCheckAllowance';
import { handleNegativeValue } from '@/utils';
import { extractDetailsFromError } from '@/utils/extractDetailsFromError';
import Image from 'next/image';

/* ═══════════════════════════════════════════════════════════════════════════ */

function useCountdown(ts: number) {
  const calc = useCallback(() => {
    const d = ts * 1000 - Date.now();
    if (d <= 0) return { d: 0, h: 0, m: 0, s: 0 };
    return { d: Math.floor(d / 864e5), h: Math.floor((d % 864e5) / 36e5), m: Math.floor((d % 36e5) / 6e4), s: Math.floor((d % 6e4) / 1e3) };
  }, [ts]);
  const [t, setT] = useState(calc);
  useEffect(() => { const id = setInterval(() => setT(calc()), 1e3); return () => clearInterval(id); }, [calc]);
  return t;
}

function CopyBtn({ text, className = '' }: { text: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); }} className={`inline-flex items-center text-white/40 hover:text-emerald-400 transition-colors ${className}`}>
      {ok ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
    </button>
  );
}

function fmt(n: number) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

/* ═══════════════════════════════════════════════════════════════════════════ */

export default function ICOView() {
  const { address } = useAccount();
  const { isConnected } = useAppKitAccount();
  const { open } = useAppKit();
  const { chainId } = useAppKitNetwork();
  const qc = useQueryClient();
  const { data: blockNumber } = useBlockNumber({ watch: true });

  const [amount, setAmount] = useState('');
  const [isApproved, setIsApproved] = useState(true);
  const { writeContractAsync, isPending } = useWriteContract();

  const cid0 = chainId ? Number(chainId) : 56;

  const { data: acceptedTokens } = useReadContract({ ...iocConfig, functionName: 'getAcceptedTokenList', chainId: cid0 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const usdtAddress = (acceptedTokens as any)?.[0] as Address | undefined;

  const result = useReadContracts({
    contracts: ([
      { ...iocConfig,   functionName: 'getSaleTokenPrice',         args: [0],                     chainId: cid0 },
      { ...iocConfig,   functionName: 'saleType2IcoDetail',        args: [0],                     chainId: cid0 },
      { ...tokenConfig, functionName: 'totalSupply',                                               chainId: cid0 },
      { ...iocConfig,   functionName: 'user2SaleType2Contributor', args: [address as Address, 0], chainId: cid0 },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ] as any),
  });

  const calcResult = useReadContracts({
    contracts: ([
      { ...iocConfig, functionName: 'calculateUSDAmount', args: [usdtAddress ?? zeroAddress, parseEther(amount || '0')], chainId: cid0 },
      { ...iocConfig, functionName: 'exchangelaunchDate',                                                                 chainId: cid0 },
      { ...iocConfig, functionName: 'totalContributor',   args: [0],                                                     chainId: cid0 },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ] as any),
  });

  const stats = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rd = result?.data as any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cd = calcResult?.data as any[];
    if (!rd) return null;
    const tokenPrice   = Number(formatEther(BigInt(rd[0]?.result ?? 0)));
    const sale         = rd[1]?.result;
    const totalSupply  = Number(formatEther(BigInt(sale?.saleTokenAmount ?? 0)));
    const remaining    = Number(formatEther(BigInt(sale?.saleQuantity ?? 0)));
    const sold         = totalSupply - remaining;
    const minBuyUsd    = Number(formatEther(BigInt(sale?.minBuyInUsd ?? 0)));
    const endAt        = Number(sale?.endAt ?? 0);
    const contributors = Number(cd?.[2]?.result ?? 0);
    const usdValue     = cd ? Number(formatEther(BigInt(cd[0]?.result ?? 0))) : 0;
    const phyReceive   = tokenPrice > 0 ? ((usdValue > 0 ? usdValue : Number(amount)) / tokenPrice) : 0;
    return { tokenPrice, totalSupply, sold, remaining, soldUsd: sold * tokenPrice, totalUsd: totalSupply * tokenPrice, progress: totalSupply > 0 ? (sold / totalSupply) * 100 : 0, minBuyUsd, endAt, contributors, phyReceive: phyReceive > 0 ? phyReceive.toFixed(2) : '0' };
  }, [result, calcResult, amount]);

  const countdown = useCountdown(stats?.endAt ?? 0);

  const allowanceResult = useCheckAllowance({ spenderAddress: ICOContractAddress, token: usdtAddress ?? zeroAddress });
  useEffect(() => {
    if (allowanceResult && address) {
      const price = parseFloat(amount === '' ? '0' : amount);
      const allowance = parseFloat(formatEther(allowanceResult.data ?? BigInt(0)));
      setIsApproved(allowance >= price);
    }
  }, [allowanceResult, address, amount]);

  const { data: usdtBalance } = useReadContract({ abi: erc20Abi, address: usdtAddress ?? zeroAddress, functionName: 'balanceOf', args: [address as Address], account: address, query: { enabled: !!usdtAddress && !!address } });
  const usdtBal = usdtBalance ? Number(formatEther(BigInt(usdtBalance))) : 0;

  useEffect(() => {
    qc.invalidateQueries({ queryKey: allowanceResult.queryKey });
    qc.invalidateQueries({ queryKey: result.queryKey });
  }, [blockNumber, qc, result, allowanceResult]);

  const handleBuy = async () => {
    if (!usdtAddress) { toast.error('USDT not configured'); return; }
    try {
      const res = await writeContractAsync({
        address: ICOContractAddress, abi: IcoABI, functionName: 'buy',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        args: [0, usdtAddress as Address, parseUnits(amount, 18)] as any,
      });
      if (res) { setAmount(''); toast.success('Purchase successful!'); }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) { toast.error(extractDetailsFromError(error.message as string) as string); }
  };

  const handleApprove = async () => {
    if (!usdtAddress) return;
    try {
      const res = await writeContractAsync({ abi: erc20Abi, address: usdtAddress, functionName: 'approve', args: [ICOContractAddress, parseEther(amount || '0')], account: address });
      if (res) { setIsApproved(true); toast.success('USDT approved'); }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) { toast.error(extractDetailsFromError(error.message as string) as string); }
  };

  const onClickBuy = () => {
    if (!address) { open(); return; }
    if (!isApproved) { handleApprove(); } else { handleBuy(); }
  };

  const amt = Number(amount);
  const minNotMet = amt > 0 && stats && amt < stats.minBuyUsd;
  const insufficientBal = amt > 0 && amt > usdtBal;
  const cantBuy = !amount || amt <= 0 || !!minNotMet || !!insufficientBal || isPending;
  const btnLabel = !address ? 'Connect Wallet' : isPending ? (isApproved ? 'Confirming...' : 'Approving...') : insufficientBal ? 'Insufficient USDT' : !isApproved ? 'Approve USDT' : 'Buy PHYC Tokens';
  const presets = [50, 100, 250, 500, 1000];
  const progressPct = stats?.progress ?? 0;

  /* ═══════════════════════════════════════════════════════════════════════ */

  return (
    <div className="relative overflow-hidden min-h-screen">

      {/* ── AMBIENT BACKGROUND ──────────────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/4 h-[600px] w-[600px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute top-[40%] -right-32 h-[500px] w-[500px] rounded-full bg-teal-400/[0.07] blur-[140px]" />
        <div className="absolute -bottom-32 -left-20 h-[400px] w-[400px] rounded-full bg-emerald-600/[0.06] blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 pt-20 sm:pt-24 lg:pt-28 pb-20 lg:pb-32">

        {/* ══ BUY CARD FIRST ON MOBILE ══════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_460px] gap-10 lg:gap-16 xl:gap-20 items-start">

          {/* ════════════════════════════════════════════════════════════════
             LEFT COLUMN — info (order-2 on mobile so card shows first)
             ════════════════════════════════════════════════════════════════ */}
          <div className="order-2 lg:order-1 space-y-10 lg:space-y-12">

            {/* ── HERO ──────────────────────────────────────────────────── */}
            <div className="space-y-5 sm:space-y-6">
              {/* badge */}
              <div className="inline-flex items-center gap-2.5 rounded-full px-4 py-2
                bg-gradient-to-r from-emerald-500/15 to-teal-500/10
                border border-emerald-500/25
                shadow-[0_0_24px_-4px_rgba(16,185,129,0.2)]">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>
                <span className="text-xs font-bold text-emerald-300 uppercase tracking-[0.15em]">Token Sale is Live</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[3.5rem] font-extrabold leading-[1.1] tracking-tight">
                <span className="text-white">Invest in </span>
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-200 bg-clip-text text-transparent">PHYC Token</span>
                  <span className="absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-gradient-to-r from-emerald-500/60 via-emerald-400/40 to-transparent blur-[1px]" />
                </span>
                <br />
                <span className="text-white/90">at the Best Price</span>
              </h1>

              <p className="text-sm sm:text-base text-white/50 leading-relaxed max-w-lg">
                Get early access before public listing. On-chain settlement, transparent pricing, no middlemen.
              </p>

            </div>

            {/* ── COUNTDOWN ─────────────────────────────────────────────── */}
            {(stats?.endAt ?? 0) > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white/40 uppercase tracking-[0.15em]">Sale Ends In</span>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  {[
                    { v: countdown.d, l: 'Days' },
                    { v: countdown.h, l: 'Hours' },
                    { v: countdown.m, l: 'Min' },
                    { v: countdown.s, l: 'Sec' },
                  ].map((item, i) => (
                    <div key={item.l} className="flex items-center gap-2 sm:gap-3">
                      {i > 0 && <span className="text-white/10 text-xl sm:text-2xl font-light mb-5 select-none">:</span>}
                      <div className="flex flex-col items-center">
                        <div className="relative w-[56px] h-[56px] sm:w-[72px] sm:h-[68px]">
                          <div className="absolute inset-x-1 bottom-0 h-[4px] rounded-b-xl bg-black/50 blur-[2px]" />
                          <div className="absolute inset-0 rounded-xl sm:rounded-2xl bg-gradient-to-b from-white/10 to-white/[0.03]" />
                          <div className="absolute inset-[1px] rounded-[11px] sm:rounded-[15px] bg-gradient-to-b from-[#0f1a12] to-[#080e09] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-2px_4px_rgba(0,0,0,0.3)]">
                            <span className="text-2xl sm:text-[30px] font-bold text-white tabular-nums">{String(item.v).padStart(2, '0')}</span>
                          </div>
                          <div className="absolute inset-x-3 top-[1px] h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                        </div>
                        <span className="mt-2 text-[10px] font-bold text-white/65 uppercase tracking-[0.15em]">{item.l}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── PROGRESS ──────────────────────────────────────────────── */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-white/50 font-medium">Sale Progress</span>
                <span className="text-base font-bold text-emerald-400">{progressPct.toFixed(1)}%</span>
              </div>
              <div className="relative h-5 rounded-full overflow-hidden border border-emerald-800/20"
                style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.25) 100%)', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5), inset 0 -1px 0 rgba(255,255,255,0.04), 0 1px 0 rgba(255,255,255,0.03)' }}>
                <div className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${Math.max(progressPct, 2)}%`,
                    background: 'linear-gradient(180deg, #34d399 0%, #059669 50%, #047857 100%)',
                    boxShadow: '0 0 20px rgba(16,185,129,0.5), inset 0 1px 0 rgba(255,255,255,0.25), inset 0 -1px 2px rgba(0,0,0,0.2)',
                  }}
                />
                <div className="absolute inset-y-0 left-0 rounded-full overflow-hidden" style={{ width: `${Math.max(progressPct, 2)}%` }}>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-pulse" />
                </div>
              </div>
              <div className="flex justify-between text-sm text-white/80 font-bold">
                <span>${fmt(stats?.soldUsd ?? 0)} raised</span>
                <span>${fmt(stats?.totalUsd ?? 0)} target</span>
              </div>
            </div>

            {/* ── STAT CARDS ────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Price',        val: stats?.tokenPrice ? `$${stats.tokenPrice}` : '—', icon: <TrendingUp size={16} />, accent: true },
                { label: 'Total Supply', val: stats ? fmt(stats.totalSupply) : '—',              icon: <Globe size={16} /> },
                { label: 'Min Purchase', val: stats?.minBuyUsd ? `$${stats.minBuyUsd}` : '—',   icon: <Shield size={16} /> },
              ].map((m) => (
                <div key={m.label}
                  className="group relative rounded-2xl p-[1px] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_-8px_rgba(16,185,129,0.15)]"
                  style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.03) 100%)' }}>
                  <div className="rounded-2xl p-4 space-y-2.5 h-full"
                    style={{
                      background: 'linear-gradient(180deg, rgba(15,26,18,0.95) 0%, rgba(8,14,9,0.98) 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 4px 16px -4px rgba(0,0,0,0.4)',
                    }}>
                    <div className="flex items-center gap-2 text-white/40 group-hover:text-emerald-400/60 transition-colors">
                      {m.icon}
                      <span className="text-[11px] font-bold uppercase tracking-[0.1em]">{m.label}</span>
                    </div>
                    <p className={`text-lg sm:text-xl font-bold ${m.accent ? 'text-emerald-400' : 'text-white/90'}`}>{m.val}</p>
                  </div>
                </div>
              ))}
            </div>


          </div>

          {/* ════════════════════════════════════════════════════════════════
             RIGHT — BUY CARD (order-1 on mobile so it shows first)
             ════════════════════════════════════════════════════════════════ */}
          <div className="order-2 lg:order-1 lg:sticky lg:top-24 w-full">

            <div className="relative">
              {/* glow behind card */}
              <div className="absolute -inset-4 rounded-[36px] bg-emerald-500/[0.06] blur-[40px]" />
              {/* gradient border */}
              <div className="absolute -inset-[2px] rounded-[30px]"
                style={{ background: 'linear-gradient(170deg, rgba(16,185,129,0.3) 0%, rgba(16,185,129,0.05) 30%, rgba(255,255,255,0.05) 100%)' }} />

              <div className="relative rounded-[28px] overflow-hidden"
                style={{
                  background: 'linear-gradient(180deg, rgba(12,20,14,0.98) 0%, rgba(6,10,7,0.99) 100%)',
                  boxShadow: '0 24px 80px -16px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.06)',
                }}>

                {/* top accent line */}
                <div className="h-[2px]" style={{ background: 'linear-gradient(90deg, transparent 5%, rgba(16,185,129,0.6) 50%, transparent 95%)' }} />
                <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent 15%, rgba(255,255,255,0.06) 50%, transparent 85%)' }} />

                {/* header */}
                <div className="px-5 sm:px-7 pt-6 sm:pt-7 pb-4 sm:pb-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl sm:text-[22px] font-bold text-white tracking-tight">Buy PHYC</h2>
                      <p className="text-sm text-white/45 mt-1.5">
                        1 PHYC = <span className="text-emerald-400 font-bold">{stats?.tokenPrice ? `$${stats.tokenPrice}` : '—'}</span> USDT
                      </p>
                    </div>
                    <div className="relative w-12 h-12 sm:w-14 sm:h-14">
                      <div className="absolute inset-0 rounded-2xl" style={{ background: 'linear-gradient(145deg, rgba(16,185,129,0.25), rgba(16,185,129,0.08))', boxShadow: '0 4px 16px -2px rgba(16,185,129,0.2), inset 0 1px 0 rgba(255,255,255,0.1)' }} />
                      <div className="absolute inset-[1px] rounded-[15px] bg-[#0a130c] flex items-center justify-center">
                        <Image src="/images/home/logo.png" alt="PHYC" width={28} height={28} className="rounded-full drop-shadow-[0_2px_6px_rgba(16,185,129,0.4)] sm:w-8 sm:h-8" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-px mx-5" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' }} />

                {/* body */}
                <div className="px-5 sm:px-7 py-5 sm:py-7 space-y-5 sm:space-y-6">

                  {/* wallet */}
                  <button
                    onClick={() => open()}
                    className={`w-full flex items-center justify-center gap-2.5 rounded-2xl border py-3 sm:py-3.5 text-sm font-semibold transition-all duration-200 ${
                      isConnected && address
                        ? 'border-emerald-500/20 text-emerald-400'
                        : 'border-dashed border-white/10 text-white/50 hover:text-white/70 hover:border-emerald-500/25'
                    }`}
                    style={isConnected && address ? {
                      background: 'linear-gradient(180deg, rgba(16,185,129,0.1) 0%, rgba(16,185,129,0.04) 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(16,185,129,0.12)',
                    } : { background: 'rgba(255,255,255,0.02)' }}
                  >
                    {isConnected && address ? (
                      <>
                        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)] animate-pulse" />
                        <span className="text-white/50 text-xs sm:text-sm">Connected</span>
                        <span className="font-mono text-emerald-400 text-xs sm:text-sm">{address.slice(0, 6)}…{address.slice(-4)}</span>
                        <CopyBtn text={address} className="ml-0.5" />
                      </>
                    ) : (
                      <><Wallet size={16} /><span>Connect Wallet</span></>
                    )}
                  </button>

                  {/* ── YOU PAY ────────────────────────────────────────── */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white/40 uppercase tracking-[0.1em]">You Pay</span>
                      {address && (
                        <button onClick={() => setAmount(String(Math.floor(usdtBal)))} className="text-xs text-white/40 hover:text-emerald-400 transition-colors">
                          Balance: <span className="font-bold">{fmt(usdtBal)}</span> USDT
                        </button>
                      )}
                    </div>
                    <div className="rounded-2xl transition-all duration-200 focus-within:shadow-[0_0_0_2px_rgba(16,185,129,0.35),0_0_24px_-4px_rgba(16,185,129,0.2)]"
                      style={{
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.02) 100%)',
                        boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.3), inset 0 -1px 0 rgba(255,255,255,0.03), 0 1px 0 rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }}>
                      <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4">
                        <input
                          type="number"
                          value={amount}
                          onKeyDown={handleNegativeValue}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.00"
                          className="flex-1 min-w-0 bg-transparent text-xl sm:text-2xl font-bold text-white outline-none placeholder-white/15 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <div className="flex-shrink-0 flex items-center gap-2 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5"
                          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 2px 4px rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)' }}>
                          <Image src="/images/coin-icon/usdt.png" alt="USDT" width={22} height={22} className="rounded-full" />
                          <span className="text-sm font-bold text-white">USDT</span>
                        </div>
                      </div>
                    </div>

                    {/* presets */}
                    <div className="flex gap-1.5">
                      {presets.map((p) => (
                        <button
                          key={p}
                          onClick={() => setAmount(String(p))}
                          className="flex-1 rounded-xl py-2 sm:py-2.5 text-xs font-bold transition-all duration-200"
                          style={amount === String(p) ? {
                            background: 'linear-gradient(180deg, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0.1) 100%)',
                            border: '1px solid rgba(16,185,129,0.3)',
                            color: 'rgb(52,211,153)',
                            boxShadow: '0 0 16px -4px rgba(16,185,129,0.35), inset 0 1px 0 rgba(16,185,129,0.12)',
                          } : {
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(255,255,255,0.07)',
                            color: 'rgba(255,255,255,0.4)',
                          }}
                        >
                          ${p >= 1000 ? `${p / 1000}K` : p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* swap divider */}
                  <div className="flex items-center gap-4 -my-1">
                    <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' }} />
                    <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center"
                      style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 2px 6px rgba(0,0,0,0.25)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <ArrowDownUp size={15} className="text-white/35" />
                    </div>
                    <div className="flex-1 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' }} />
                  </div>

                  {/* ── YOU RECEIVE ────────────────────────────────────── */}
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold text-white/40 uppercase tracking-[0.1em]">You Receive</span>
                    <div className="rounded-2xl"
                      style={{
                        background: 'linear-gradient(180deg, rgba(16,185,129,0.08) 0%, rgba(16,185,129,0.03) 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(16,185,129,0.1), 0 1px 0 rgba(255,255,255,0.02)',
                        border: '1px solid rgba(16,185,129,0.15)',
                      }}>
                      <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4">
                        <span className="flex-1 text-xl sm:text-2xl font-bold text-white">{stats?.phyReceive ?? '0'}</span>
                        <div className="flex-shrink-0 flex items-center gap-2 rounded-xl px-3 sm:px-4 py-2 sm:py-2.5"
                          style={{ background: 'linear-gradient(180deg, rgba(16,185,129,0.15) 0%, rgba(16,185,129,0.08) 100%)', border: '1px solid rgba(16,185,129,0.2)', boxShadow: 'inset 0 1px 0 rgba(16,185,129,0.12)' }}>
                          <Image src="/images/home/logo.png" alt="PHYC" width={22} height={22} className="rounded-full" />
                          <span className="text-sm font-bold text-emerald-400">PHYC</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* warnings */}
                  {minNotMet && (
                    <div className="flex items-center justify-center gap-2 text-sm text-amber-400/80 font-medium py-1">
                      <Shield size={14} /> Minimum purchase is ${stats?.minBuyUsd} USDT
                    </div>
                  )}
                  {insufficientBal && !minNotMet && (
                    <div className="flex items-center justify-center gap-2 text-sm text-red-400/80 font-medium py-1">
                      <Wallet size={14} /> Insufficient USDT balance
                    </div>
                  )}

                  {/* ── BUY BUTTON ───────────────────────────────────── */}
                  <button
                    onClick={onClickBuy}
                    disabled={address ? cantBuy : false}
                    className="group w-full relative flex items-center justify-center gap-2.5 rounded-2xl py-4 sm:py-[18px] text-[15px] font-bold text-white transition-all duration-300 active:scale-[0.98]
                      disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:active:scale-100"
                    style={{
                      background: 'linear-gradient(180deg, #34d399 0%, #059669 60%, #047857 100%)',
                      boxShadow: cantBuy && address
                        ? 'none'
                        : '0 0 0 1px rgba(16,185,129,0.35), 0 4px 0 0 #065f46, 0 8px 24px -4px rgba(16,185,129,0.4), inset 0 1px 0 rgba(255,255,255,0.25)',
                      textShadow: '0 1px 2px rgba(0,0,0,0.25)',
                    }}
                  >
                    {isPending ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : !address ? (
                      <Wallet size={18} />
                    ) : (
                      <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
                    )}
                    {btnLabel}
                  </button>

                  {/* trust badges */}
                  <div className="flex items-center justify-center gap-5 sm:gap-6 pt-1">
                    {[
                      { icon: <Shield size={12} />, text: 'On-Chain' },
                      { icon: <Lock size={12} />,   text: 'Audited' },
                      { icon: <Clock size={12} />,  text: 'Instant' },
                    ].map((b) => (
                      <span key={b.text} className="flex items-center gap-1.5 text-[11px] text-white/30 font-semibold">
                        {b.icon}{b.text}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
