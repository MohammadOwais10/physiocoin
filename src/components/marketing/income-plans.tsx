"use client";
import React from "react";
import { MagicCard } from "../ui/magic-card";

const incomePlans = [
  {
    title: "Trade Growth Income",
    description: "Users can buy Physio Coin during the ICO phase directly from the platform. Coins will be distributed at the official ICO price.",
    reward: "10% Coins One-Time Reward",
    color: "text-green-500"
  },
  {
    title: "Referral Income",
    description: "Earn 0.5% per month on the investment of your direct users for a period of 60 months",
    reward: "10% Direct Referral Bonus",
    color: "text-green-500"
  },
  {
    title: "Stability Return Program",
    description: "3.3% return every 2 months = Stable long-term income",
    reward: "Coin Staking Available",
    color: "text-green-500"
  }
];




export default function IncomePlans({ id }: { id: string }) {
  return (
    <div id={id} className="bg-transparent min-h-screen text-white py-[50px] md:py-[150px]">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Income Plans
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300">
            Multiple ways to earn with Physio Coin - from direct trading to referral bonuses and staking rewards
          </p>
        </div>

        {/* Main Income Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {incomePlans.map((plan, index) => (
            <MagicCard key={index} className="p-6 h-full flex flex-col justify-between" gradientSize={150}>
              <div className="">
              <h3 className={`text-[24px] font-bold mb-4 ${plan.color}`}>
                {plan.title}
              </h3>
              <p className="text-gray-300 mb-4">
                {plan.description}
              </p>
              </div>
              <div className="bg-gradient-to-r from-green-600/20 to-green-600/20 p-4 rounded-lg">
                <p className="text-white font-semibold">{plan.reward}</p>
              </div>
            </MagicCard>
          ))}
        </div>

      </div>
    </div>
  );
}
