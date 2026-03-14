"use client";

import Link from "next/link";
import { convertToAbbreviated } from "@/utils";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import { useTokenPrice } from "@/hooks/useTokenPrice";
import { useContributor } from "@/hooks/useContributor";
import {
  Coins, BarChart2, Users, TrendingUp, DollarSign, GitBranch,
  Copy, CheckCircle, Package, ArrowDownToLine, ChevronRight,
  Zap, AlertCircle, GitFork,
} from "lucide-react";
import { cn } from "@/lib";
import {
  useWalletBalance, useBinaryDashboard, useMyPackage, useDirectReferrals,
} from "@/hooks/useBackendDashboard";
import { useAuth, getUserDisplayName } from "@/context/AuthContext";
import { useState } from "react";
import { format } from "date-fns";

/* ── Stat card ── */
interface StatCardProps {
  title: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  accent?: "blue" | "red" | "green";
}

function GlassStat({ title, value, sub, icon, accent = "green" }: StatCardProps) {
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

/* ── Progress bar ── */
function Bar({ pct, color = "bg-emerald-500" }: { pct: number; color?: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-white/10">
      <div
        className={cn("h-1.5 rounded-full transition-all duration-700", color)}
        style={{ width: `${Math.min(pct, 100)}%` }}
      />
    </div>
  );
}

/* ── Row divider label ── */
function RowLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-3">{children}</p>;
}

export default function Dashboard() {
  const [copied, setCopied] = useState(false);
  const { formatted: tokenBalance } = useTokenBalance();
  const { formatted: tokenPrice }   = useTokenPrice();
  const { spotVolume }              = useContributor();
  const { user }                    = useAuth();

  const { data: walletData }    = useWalletBalance();
  const { data: binaryData }    = useBinaryDashboard();
  const { data: myPackageData } = useMyPackage();
  const { data: directRes }     = useDirectReferrals();

  const aizuUSDTAmount = tokenBalance * tokenPrice;
  const spotVolumeNum  = Number(spotVolume ?? 0);

  const w   = walletData?.data;
  const pkg = myPackageData?.data?.user;

  const backendBalance = w?.withdrawableBalance      ?? 0;
  const totalEarnings  = w?.totalEarnings             ?? 0;
  const pairIncome     = w?.pairMatchingBalance        ?? 0;
  const otherIncome    = w?.otherIncomesBalance        ?? 0;
  const pending        = w?.pendingWithdrawable         ?? 0;
  const totalPairs     = binaryData?.data?.treeStats?.totalPairs ?? 0;
  const directCount    = directRes?.data?.count        ?? 0;

  const cap        = w?.monthlyCap;
  const capPct     = Math.min(cap?.percentage ?? 0, 100);
  const capReached = cap?.status === "reached";

  return (
    <>
      {/* ── Welcome banner ── */}
      {user && (
        <div className="mb-6 rounded-card border border-emerald-500/20 bg-emerald-500/5 px-5 py-4 flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-sm text-gray-400">Welcome back,</p>
            <p className="text-lg font-semibold text-white">{getUserDisplayName(user)}</p>
            <div className="mt-1.5 flex items-center gap-2 flex-wrap">
              {pkg?.package ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-400 capitalize">
                  <Zap size={9} /> {pkg.package} Package
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-0.5 text-xs font-medium text-yellow-400">
                  <AlertCircle size={9} /> No active package
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-gray-400">
                <Users size={9} /> {directCount} direct referrals
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!pkg?.package && (
              <Link href="/dashboard/packages" className="inline-flex items-center gap-1.5 rounded-badge bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition-colors">
                <Zap size={13} /> Activate
              </Link>
            )}
          </div>
        </div>
      )}


      {/* ── Stat cards ── */}
      <RowLabel>Overview</RowLabel>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
        <GlassStat
          title="Available Balance"
          value={`$${convertToAbbreviated(backendBalance)}`}
          sub="Withdrawable USDT"
          icon={<DollarSign size={18} />}
        />
        <GlassStat
          title="Total Earnings"
          value={`$${convertToAbbreviated(totalEarnings)}`}
          sub="All-time earnings"
          icon={<TrendingUp size={18} />}
        />
        <GlassStat
          title="Pair Income"
          value={`$${convertToAbbreviated(pairIncome)}`}
          sub={`${totalPairs} pairs matched`}
          icon={<GitBranch size={18} />}
        />
        <GlassStat
          title="PHY Token Balance"
          value={`${convertToAbbreviated(tokenBalance)} PHY`}
          sub={`≈ $${convertToAbbreviated(aizuUSDTAmount)}`}
          icon={<Coins size={18} />}
        />
        <GlassStat
          title="Coin Worth at Launch"
          value={`${convertToAbbreviated(spotVolumeNum) || "0"} COIN`}
          sub={`≈ $${convertToAbbreviated(spotVolumeNum * 0.06) || "0"}`}
          icon={<TrendingUp size={18} />}
        />
        <GlassStat
          title="Projected at $1"
          value={`${convertToAbbreviated(spotVolumeNum) || "0"} COIN`}
          sub={`≈ $${convertToAbbreviated(spotVolumeNum) || "0"}`}
          icon={<BarChart2 size={18} />}
        />
      </div>

      {/* ── Quick actions ── */}
      <RowLabel>Quick Actions</RowLabel>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
        {[
          { label: "Buy Package",  href: "/dashboard/packages", icon: Coins           },
          { label: "Refer & Earn", href: "/dashboard/referral", icon: Users           },
          { label: "Binary Tree",  href: "/dashboard/tree",     icon: GitFork         },
          { label: "Withdraw",     href: "/dashboard/withdraw", icon: ArrowDownToLine },
        ].map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="flex items-center justify-center gap-2 rounded-pill border border-emerald-500/40 bg-transparent hover:bg-emerald-500/10 hover:border-emerald-500 px-4 py-3 text-sm font-medium text-emerald-400 transition-all duration-200"
          >
            <Icon size={15} />
            {label}
          </Link>
        ))}
      </div>

      {/* ── Active Package + Income Breakdown ── */}
      <RowLabel>Package & Earnings</RowLabel>
      <div className="grid lg:grid-cols-2 gap-4 mb-6">

        {/* Active Package */}
        <div className="rounded-card border border-emerald-500/20 bg-surface-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-badge bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <Package size={15} />
              </div>
              <p className="text-sm font-semibold text-white">Active Package</p>
            </div>
            {pkg?.packageStatus && (
              <span className={cn(
                "text-[10px] px-2.5 py-0.5 rounded-full border font-medium capitalize",
                pkg.packageStatus === "active"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  : "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
              )}>
                {pkg.packageStatus}
              </span>
            )}
          </div>

          {pkg?.package ? (
            <div className="flex-1 space-y-4">
              {/* Tier name + invested */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-white capitalize">{pkg.package}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {pkg.purchaseDate ? ` · Since ${format(new Date(pkg.purchaseDate), "MMM d, yyyy")}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-white">${(pkg?.totalInvestment ?? 0).toLocaleString()}</p>
                  <p className="text-xs text-gray-500">Total invested</p>
                </div>
              </div>

              {/* Monthly cap progress */}
              {cap && (w?.package?.monthlyCap ?? 0) > 0 && (
                <div className="rounded-lg border border-white/5 bg-white/[0.03] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-400">Monthly Cap</p>
                    <span className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full border font-medium",
                      capReached
                        ? "border-red-500/30 bg-red-500/10 text-red-400"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    )}>
                      {capReached ? "Reached" : `${capPct.toFixed(0)}% used`}
                    </span>
                  </div>
                  <Bar pct={capPct} color={capReached ? "bg-red-500" : "bg-emerald-500"} />
                  <div className="flex justify-between text-[11px]">
                    <span className="text-gray-500">${(cap.used ?? 0).toLocaleString()} used</span>
                    <span className="text-emerald-400">${(cap.remaining ?? 0).toLocaleString()} left</span>
                    <span className="text-gray-500">${(cap.limit ?? 0).toLocaleString()} limit</span>
                  </div>
                </div>
              )}

              {/* Row stats */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Monthly Cap",    val: `$${(pkg.monthlyCap ?? 0).toLocaleString()}`,         color: "text-gray-300" },
                  { label: "Cap Remaining",  val: cap ? `$${(cap.remaining ?? 0).toLocaleString()}` : "—",     color: "text-emerald-400" },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2">
                    <p className="text-[10px] text-gray-500 mb-0.5">{s.label}</p>
                    <p className={cn("text-sm font-semibold", s.color)}>{s.val}</p>
                  </div>
                ))}
              </div>

              <Link
                href="/dashboard/packages"
                className="flex items-center justify-center gap-2 rounded-badge border border-emerald-500/30 hover:bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-400 transition-colors"
              >
                Upgrade Package <ChevronRight size={12} />
              </Link>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-8">
              <div className="h-12 w-12 rounded-lg border border-yellow-500/20 bg-yellow-500/10 flex items-center justify-center">
                <AlertCircle size={20} className="text-yellow-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">No Active Package</p>
                <p className="text-xs text-gray-500 mt-0.5">Purchase a package to start earning</p>
              </div>
              <Link href="/dashboard/packages" className="inline-flex items-center gap-1.5 rounded-badge bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-medium text-white transition-colors">
                <Zap size={12} /> View Packages
              </Link>
            </div>
          )}
        </div>

        {/* Income Breakdown */}
        <div className="rounded-card border border-emerald-500/20 bg-surface-card p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-white">Income Breakdown</p>
            <Link href="/dashboard/earning" className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
              Details <ChevronRight size={12} />
            </Link>
          </div>

          <div className="space-y-3">
            {[
              { label: "Withdrawable",  val: backendBalance, pct: totalEarnings > 0 ? backendBalance / totalEarnings * 100 : 0, color: "bg-emerald-500",  dot: "bg-emerald-400" },
              { label: "Pair Matching", val: pairIncome,     pct: totalEarnings > 0 ? pairIncome     / totalEarnings * 100 : 0, color: "bg-emerald-600",    dot: "bg-emerald-600"   },
              { label: "Other Income",  val: otherIncome,    pct: totalEarnings > 0 ? otherIncome    / totalEarnings * 100 : 0, color: "bg-emerald-800",  dot: "bg-emerald-800" },
              { label: "Pending",       val: pending,        pct: pending > 0 ? 40 : 0,                                         color: "bg-yellow-600",  dot: "bg-yellow-600" },
            ].map((s) => (
              <div key={s.label} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", s.dot)} />
                    <span className="text-xs text-gray-400">{s.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-white">${s.val.toFixed(2)}</span>
                </div>
                <Bar pct={s.pct} color={s.color} />
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs text-gray-500">Total Earnings</span>
            <span className="text-base font-bold text-white">${(totalEarnings ?? 0).toLocaleString()}</span>
          </div>
        </div>
      </div>


      {/* ── Referral link ── */}
      {user?.referralCode && (
        <div className="mb-8 rounded-card border border-emerald-500/20 bg-surface-card px-5 py-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="min-w-0">
              <p className="text-xs text-gray-500 mb-1">Your referral link</p>
              <p className="text-sm font-mono text-emerald-400 truncate">
                {typeof window !== "undefined" ? window.location.origin : ""}/signup?ref={user.referralCode}
              </p>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/signup?ref=${user.referralCode}`);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="shrink-0 inline-flex items-center gap-2 rounded-badge border border-emerald-500/30 px-4 py-2 text-xs font-medium text-emerald-400 hover:bg-emerald-500/10 transition-colors"
            >
              {copied ? <CheckCircle size={13} /> : <Copy size={13} />}
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
