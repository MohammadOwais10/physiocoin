"use client";
import React from "react";
import CommonButton from "../ui/CommonButton";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const packages = [
  { name: "Package 01", capping: "$10 – $100",        investment: "$500",       coin: "$50",     physio: "$100"   },
  { name: "Package 02", capping: "$100 – $500",       investment: "$2,500",     coin: "$100",    physio: "$200"   },
  { name: "Package 03", capping: "$501 – $1,000",     investment: "$5,000",     coin: "$1,000",  physio: "$2,000" },
  { name: "Package 04", capping: "$1,001 – $2,000",   investment: "$10,000",    coin: "$2,500",  physio: "$5,000" },
  { name: "Package 05", capping: "$2,001 – $5,000",   investment: "$50,000",    coin: null,      physio: null     },
  { name: "Package 06", capping: "$5,001 – $10,000",  investment: "$100,000",   coin: null,      physio: null     },
  { name: "Package 07", capping: "$10,001 – $50,000", investment: "$500,000",   coin: null,      physio: null     },
  { name: "Package 08", capping: "$50,001 – $100,000",investment: "$1,000,000", coin: null,      physio: null     },
];

export default function InvestmentPackages({ id }: { id: string }) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const handleJoinNow = () => {
    router.push(isAuthenticated ? '/dashboard/packages' : '/login');
  };

  return (
    <div id={id} className="bg-transparent text-white py-10 md:py-20 relative">
      <div className="absolute hidden md:flex inset-0 bg-[radial-gradient(circle,_#ffffff15_1px,_transparent_1px)] bg-[length:24px_24px]" />

      <div className="max-w-6xl mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-14">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Investment Packages
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300">
            Choose from our range of investment packages tailored to suit your financial goals and risk appetite
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {packages.map((pkg, index) => (
            <div
              key={index}
              className="rounded-2xl border border-green-500/30 bg-black/40 backdrop-blur-sm flex flex-col overflow-hidden hover:border-green-500/60 transition-colors duration-300"
            >
              {/* Top strip */}
              <div className="bg-green-900/40 border-b border-green-500/20 px-4 py-3 text-center">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-0.5">Monthly Capping Earn</p>
                <p className="text-white font-bold text-[14px]">{pkg.capping}</p>
              </div>

              {/* Body */}
              <div className="flex flex-col flex-1 px-5 py-4">
                <p className="text-green-400 font-bold text-[17px] text-center mb-4">{pkg.name}</p>

                {/* Coin staking / physio rows — only for pkg 01–04 */}
                {(pkg.coin || pkg.physio) && (
                  <div className="space-y-2 text-sm mb-4">
                    {pkg.coin && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Coin Staking</span>
                        <span className="text-white font-semibold">{pkg.coin}</span>
                      </div>
                    )}
                    {pkg.physio && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Physio Coin</span>
                        <span className="text-white font-semibold">{pkg.physio}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Spacer pushes investment + button to bottom */}
                <div className="flex-1" />

                {/* Investment badge */}
                <div className="rounded-xl bg-green-500/10 border border-green-500/25 py-2 text-center mb-3">
                  <p className="text-[10px] text-gray-400 mb-0.5">Investment</p>
                  <p className="text-green-400 font-bold text-[16px]">{pkg.investment}</p>
                </div>

                <CommonButton title="Join Now" width="100%" onClick={handleJoinNow} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
