"use client";
import React from "react";
import { MagicCard } from "../ui/magic-card";
import CommonButton from "../ui/CommonButton";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const packages = [
  { name: "Package 01", range: "$10-$100", coin: "$50", physio: "$100", capping: "$10-$100" },
  { name: "Package 02", range: "$101-$500", coin: "$100", physio: "$200", capping: "$100-$500" },
  { name: "Package 03", range: "$501-$1000", coin: "$1000", physio: "$2000", capping: "$501-$1000" },
  { name: "Package 04", range: "$1001-$2000", coin: "$2500", physio: "$5000", capping: "$1001-$2000" },
  { name: "Package 05", range: "$2001-$5000", coin: "$5000", physio: "$10000", capping: "$2001-$5000" },
  { name: "Package 06", range: "$5001-$10000", coin: "$50000", physio: "$100000", capping: "$5001-$10000" },
  { name: "Package 07", range: "$10000-$50000", coin: "$500000", physio: "$1000000", capping: "$10001-$50000" },
  { name: "Package 08", range: "$50001-$100000", coin: "$1000000", physio: "$2000000", capping: "$50001-$100000" }
];

export default function InvestmentPackages({ id }: { id: string }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const handleJoinNow = () => {
    if (isAuthenticated) {
      router.push('/dashboard/packages');
    } else {
      router.push('/login');
    }
  };
  return (
    <div id={id} className="bg-transparent min-h-screen text-white py-10 md:py-20 relative">
                  <div className="absolute hidden md:flex  inset-0 bg-[radial-gradient(circle,_#ffffff15_1px,_transparent_1px)] bg-[length:24px_24px]"></div>

      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Investment Packages
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300">
            Choose from our range of investment packages tailored to suit your financial goals and risk appetite
          </p>
        </div>

        {/* Investment Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg, index) => (
            <MagicCard key={index} className="p-6 h-full flex flex-col justify-between">
              <div>
                <h4 className="text-[20px] font-bold text-green-500 mb-4">{pkg.name}</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Range:</span>
                    <span className="text-white font-semibold">{pkg.range}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Coin Staking:</span>
                    <span className="text-white font-semibold">${pkg.coin}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Physio Coin:</span>
                    <span className="text-white font-semibold">${pkg.physio}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Monthly Cap:</span>
                    <span className="text-white font-semibold">${pkg.capping}</span>
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <CommonButton title="Join Now" width="100%" onClick={handleJoinNow} />
              </div>
            </MagicCard>
          ))}
        </div>
      </div>
    </div>
  );
}
