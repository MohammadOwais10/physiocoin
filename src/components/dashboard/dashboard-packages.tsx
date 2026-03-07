"use client";

import { cn } from "@/lib";
import { Coins, TrendingUp, DollarSign } from "lucide-react";

const packages = [
  { name: "Package 01", range: "$10-$100", coin: "$50", physio: "$100", capping: "$10-$100", accent: "green" as const },
  { name: "Package 02", range: "$101-$500", coin: "$100", physio: "$200", capping: "$100-$500", accent: "green" as const },
  { name: "Package 03", range: "$501-$1000", coin: "$1000", physio: "$2000", capping: "$501-$1000", accent: "green" as const },
  { name: "Package 04", range: "$1001-$2000", coin: "$2500", physio: "$5000", capping: "$1001-$2000", accent: "green" as const },
  { name: "Package 05", range: "$2001-$5000", coin: "$5000", physio: "$10000", capping: "$2001-$5000", accent: "green" as const },
  { name: "Package 06", range: "$5001-$10000", coin: "$50000", physio: "$100000", capping: "$5001-$10000", accent: "green" as const },
  { name: "Package 07", range: "$10000-$50000", coin: "$500000", physio: "$1000000", capping: "$10001-$50000", accent: "green" as const },
  { name: "Package 08", range: "$50001-$100000", coin: "$1000000", physio: "$2000000", capping: "$50001-$100000", accent: "green" as const },
];

interface PackageCardProps {
  pkg: typeof packages[0];
}

function PackageCard({ pkg }: PackageCardProps) {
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

  const buttonMap = {
    blue: "bg-brand-blue hover:bg-brand-blue/90 text-white",
    red: "bg-brand-red hover:bg-brand-red/90 text-white", 
    green: "bg-emerald-800 hover:bg-emerald-500/90 text-white",
  };

  return (
    <div className={cn("relative rounded-card p-[1px] bg-gradient-to-br", accentMap[pkg.accent])}>
      <div className="rounded-card bg-surface-card p-5 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-bold text-white">{pkg.name}</h4>
          <div className={cn("h-10 w-10 rounded-badge flex items-center justify-center", iconMap[pkg.accent])}>
            <Coins size={18} />
          </div>
        </div>

        {/* Package Details */}
        <div className="space-y-3 flex-1">
          <div className="flex justify-between items-center py-2 border-b border-gray-800">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <DollarSign size={14} />
              Range
            </span>
            <span className="text-sm font-semibold text-white">{pkg.range}</span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-gray-800">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <Coins size={14} />
              Coin Staking
            </span>
            <span className="text-sm font-semibold text-white">{pkg.coin}</span>
          </div>
          
          <div className="flex justify-between items-center py-2 border-b border-gray-800">
            <span className="text-sm text-gray-400 flex items-center gap-2">
              <TrendingUp size={14} />
              Physio Coin
            </span>
            <span className="text-sm font-semibold text-white">{pkg.physio}</span>
          </div>
          
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-400">Monthly Cap</span>
            <span className="text-sm font-semibold text-white">{pkg.capping}</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4">
          <button
            className={cn(
              "w-full py-2.5 px-4 rounded-badge font-medium text-sm transition-all duration-200",
              buttonMap[pkg.accent]
            )}
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPackages() {
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">Investment Packages</h3>
          <p className="text-gray-400">Choose from our range of investment packages tailored to your goals</p>
        </div>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {packages.map((pkg, index) => (
          <PackageCard key={index} pkg={pkg} />
        ))}
      </div>
    </div>
  );
}
