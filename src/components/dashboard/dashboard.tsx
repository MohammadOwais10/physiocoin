"use client";

import Link from "next/link";
import { convertToAbbreviated } from "@/utils";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { useTokenPrice } from "@/hooks/useTokenPrice";
import { useContributor } from "@/hooks/useContributor";
import { Coins, BarChart2, Users, TrendingUp } from "lucide-react";
import { cn } from "@/lib";
import DashboardPackages from "@/components/dashboard/dashboard-packages";

interface StatCardProps {
  title: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent?: "blue" | "red" | "green";
}

function GlassStat({ title, value, sub, icon, accent = "blue" }: StatCardProps) {
  const accentMap = {
    blue: "from-brand-blue/20 via-brand-blue/5 to-transparent border-brand-blue/30",
    red: "from-brand-red/20 via-brand-red/5 to-transparent border-brand-red/30",
    green: "from-emerald-500/20 via-emerald-500/5 to-transparent border-emerald-500/30",
  };
  const iconMap = {
    blue: "bg-brand-blue/20 text-brand-blue",
    red: "bg-brand-red/20 text-brand-red",
    green: "bg-emerald-500/20 text-emerald-400",
  };

  return (
    <div className={cn("relative rounded-card p-[1px] bg-gradient-to-br", accentMap[accent])}>
      <div className="rounded-card bg-surface-card p-5 h-full flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">{title}</p>
          <div className={cn("h-9 w-9 rounded-badge flex items-center justify-center", iconMap[accent])}>
            {icon}
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold text-white leading-tight">{value}</p>
          <p className="text-sm text-gray-500 mt-0.5">{sub}</p>
        </div>
      </div>
    </div>
  );
}

const quickActions = [
  { label: "Buy Package", href: "/#buy", icon: Coins, accent: "green" as const },
  { label: "Refer & Earn", href: "/dashboard/referral", icon: Users, accent: "green" as const },
];

export default function Dashboard() {
  const { formatted: tokenBalance } = useTokenBalance();
  const { formatted: tokenPrice } = useTokenPrice();
  const { spotVolume } = useContributor();

  const aizuUSDTAmount = tokenBalance * tokenPrice;
  const spotVolumeNum = Number(spotVolume ?? 0);

  return (
    <>
      {/* Stat cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <GlassStat
          title="Wallet Balance"
          value={`${convertToAbbreviated(tokenBalance)} COIN`}
          sub={`≈ $${convertToAbbreviated(aizuUSDTAmount)}`}
          icon={<Coins size={18} />}
          accent="green"
        />
        <GlassStat
          title="Coin Worth at Launch"
          value={`${convertToAbbreviated(spotVolumeNum) || "0"} COIN`}
          sub={`≈ $${convertToAbbreviated(spotVolumeNum * 0.06) || "0"}`}
          icon={<TrendingUp size={18} />}
          accent="green"
        />
        <GlassStat
          title="Projected at $1"
          value={`${convertToAbbreviated(spotVolumeNum) || "0"} COIN`}
          sub={`≈ $${convertToAbbreviated(spotVolumeNum) || "0"}`}
          icon={<BarChart2 size={18} />}
          accent="green"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        {quickActions.map(({ label, href, icon: Icon, accent }) => {
          const colorMap = {
            blue: "border-brand-blue/40 hover:bg-brand-blue/10 hover:border-brand-blue text-brand-blue",
            red: "border-brand-red/40 hover:bg-brand-red/10 hover:border-brand-red text-brand-red",
            green: "border-emerald-500/40 hover:bg-emerald-500/10 hover:border-emerald-500 text-emerald-400",
          };
          return (
            <Link
              key={label}
              href={href}
              className={cn(
                "flex items-center justify-center gap-2 rounded-pill border bg-transparent px-4 py-3 text-sm font-medium transition-all duration-200",
                colorMap[accent]
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </div>

      {/* Package section */}
      <DashboardPackages />

    </>
  );
}
