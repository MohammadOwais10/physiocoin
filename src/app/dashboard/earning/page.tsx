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
import { Coins, TrendingUp } from "lucide-react";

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

  const stakedAmount = stakerInfo?.amount
    ? Number(formatEther(stakerInfo.amount))
    : 0;

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl md:text-4xl text-white font-bold">Earnings</h1>
        <p className="text-gray-400 mt-1 text-sm">Track your earnings and rewards.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-8">
        {/* Stat cards */}
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
          <EarnCard
            title="Total Earnings"
            amount={`${Number(totalEarnings).toFixed(2)} Coin`}
            usd={`$${(Number(totalEarnings) * tokenPriceFmt).toFixed(2)}`}
            icon={<TrendingUp size={18} />}
            accent="green"
          />
          <EarnCard
            title="Total Amount"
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
