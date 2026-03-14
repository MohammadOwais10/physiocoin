"use client";

import { Card } from "@/components/ui/card";
import { EarningTable } from "./EarningTable";
import { formatEther } from "viem";
import { useMemo } from "react";
import { useUserStaking } from "@/hooks/useUserStaking";
import { useTokenPrice } from "@/hooks/useTokenPrice";
import { useContributor } from "@/hooks/useContributor";
import type { Staker } from "@/types";
import { cn } from "@/lib";
import { Coins, TrendingUp, DollarSign, Users, GitBranch, BarChart2 } from "lucide-react";
import { useWalletBalance } from "@/hooks/useBackendDashboard";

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
  const { stakerInfo, stakeList } = useUserStaking();
  const { raw: tokenPriceRaw } = useTokenPrice();
  const { spotVolume } = useContributor();

  // Backend earnings (monthly cap is nested inside wallet balance response)
  const { data: walletData } = useWalletBalance();

  const tokenPriceFmt = Number(formatEther(BigInt(tokenPriceRaw)));
  const spotNum = Number(spotVolume ?? 0);

  const stakeTotal = useMemo(() => {
    if (!stakeList.length) return 0;
    return stakeList.reduce((acc: number, amt: Staker) => {
      const tierType = Number(amt.tierId) === 0 ? 10 : Number(amt.tierId) === 1 ? 15 : 20;
      return acc + parseFloat(formatEther(amt.amount)) * tierType;
    }, 0);
  }, [stakeList]);

  const totalEarnings = stakeTotal + spotNum;
  const stakedAmount = stakerInfo?.amount ? Number(formatEther(stakerInfo.amount)) : 0;

  // Backend data
  const w = walletData?.data;

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl md:text-4xl text-white font-bold">Earnings</h1>
        <p className="text-gray-400 mt-1 text-sm">Track your earnings and rewards.</p>
      </div>

      {/* Backend earnings breakdown — uses correct field names from wallet.controller.js */}
      {w && (
        <div className="mb-8 space-y-4">
          <h2 className="text-lg font-semibold text-white">Platform Earnings (USDT)</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <EarnCard
              title="Total Earnings"
              amount={`$${(w.totalEarnings ?? 0).toFixed(2)}`}
              usd={`${((w.totalEarnings ?? 0) / Math.max(tokenPriceFmt, 0.0001)).toFixed(0)} PHY`}
              icon={<TrendingUp size={18} />}
              accent="green"
            />
            <EarnCard
              title="Pair Matching"
              amount={`$${(w.pairMatchingBalance ?? 0).toFixed(2)}`}
              usd="Binary pairs"
              icon={<GitBranch size={18} />}
              accent="green"
            />
            <EarnCard
              title="Other Income"
              amount={`$${(w.otherIncomesBalance ?? 0).toFixed(2)}`}
              usd="Referral + Level"
              icon={<Users size={18} />}
              accent="green"
            />
            <EarnCard
              title="Withdrawable"
              amount={`$${(w.withdrawableBalance ?? 0).toFixed(2)}`}
              usd="Available now"
              icon={<BarChart2 size={18} />}
              accent="green"
            />
          </div>

          {/* Monthly cap progress — from wallet.data.monthlyCap */}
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
                <span>${(w.monthlyCap.limit ?? 0).toLocaleString()} cap</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* On-chain earnings */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">On-Chain Earnings (PHY)</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <EarnCard
            title="Total Chain Earnings"
            amount={`${Number(totalEarnings).toFixed(2)} Coin`}
            usd={`$${(Number(totalEarnings) * tokenPriceFmt).toFixed(2)}`}
            icon={<TrendingUp size={18} />}
            accent="green"
          />
          <EarnCard
            title="Staked Amount"
            amount={`${stakedAmount.toFixed(2)} Coin`}
            usd={`$${(stakedAmount * tokenPriceFmt).toFixed(2)}`}
            icon={<Coins size={18} />}
            accent="green"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <EarningTable />
      </Card>
    </>
  );
}
