"use client";
import React from "react";
import { MagicCard } from "../ui/magic-card";

const incomePlans = [
  {
    num: "01",
    title: "Physio On Investment",
    description: "Users can buy Physio Coin during the ICO phase directly from the platform. Coins will be distributed at the official ICO price.",
    highlight: "10% One-Time Reward",
  },
  {
    num: "02",
    title: "Direct Referral Bonus",
    description: "Earn a direct referral bonus whenever someone joins the platform using your referral link and makes an investment.",
    highlight: "10% On Investment",
  },
  {
    num: "03",
    title: "Stability Return Program",
    description: "A stable, long-term passive income program rewarding investors for holding their position in the ecosystem.",
    highlight: "3.3% Every 2 Months",
  },
  {
    num: "04",
    title: "Executive Leadership Bonus",
    description: "Earn a monthly percentage on the investment of your direct users for an extended period of 60 months.",
    highlight: "0.5% Per Month × 60 Months",
  },
  {
    num: "05",
    title: "Matching Bonus",
    description: "Binary-style income structure. Earn a matching bonus when the investment volume on your left and right teams forms an equal pair of $2,000 each side.",
    highlight: "$100 Per Pair Matched",
  },
  {
    num: "06",
    title: "Level Income",
    description: "Earn 0.50% income from up to 10 levels deep in your network. The deeper your team grows, the more you earn across all levels.",
    highlight: "0.50% — 10 Levels Deep",
  },
  {
    num: "07",
    title: "Milestone Rewards Bonus",
    description: "Achieve business milestones within 90 days of ID activation. With 10 directs and 10 lakh in business, earn up to 10 lakh in rewards.",
    highlight: "Up to 10 Lakh Reward",
  },
  {
    num: "08",
    title: "Car Achievement Bonus",
    description: "Reach matching milestones to unlock monthly car achievement bonuses. Calculated as a percentage of company turnover for 36–60 months.",
    highlight: "2,000 matches → 1% CTO / 5,000 matches → 2% CTO",
  },
  {
    num: "09",
    title: "Gift Income",
    description: "Users receive gift income rewards based on their overall platform performance and activity milestones.",
    highlight: "Performance Based",
  },
  {
    num: "10",
    title: "Home Ownership Fund",
    description: "A long-term wealth-building benefit rewarding top performers in the Physio Coin ecosystem with a home ownership contribution fund.",
    highlight: "Top Performer Benefit",
  },
];

export default function IncomePlans({ id }: { id: string }) {
  return (
    <div id={id} className="bg-transparent text-white py-10 md:py-20">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Types of Income
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300">
            Multiple ways to earn with Physio Coin — from direct trading to referral bonuses, staking, and milestone rewards
          </p>
        </div>

        {/* Income Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {incomePlans.map((plan, index) => (
            <MagicCard key={index} className="p-6 h-full flex flex-col" gradientSize={150}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-9 w-9 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center text-green-400 font-bold text-sm shrink-0">
                  {plan.num}
                </div>
                <h3 className="text-[17px] font-bold text-white leading-tight">{plan.title}</h3>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed flex-1 mb-4">
                {plan.description}
              </p>
              <div className="rounded-lg bg-green-600/15 border border-green-500/25 px-4 py-2.5 text-center mt-auto">
                <p className="text-green-400 font-semibold text-sm">{plan.highlight}</p>
              </div>
            </MagicCard>
          ))}
        </div>

        {/* Matching Bonus Detail */}
        <div className="mt-14">
          <h3 data-aos="fade-right" className="text-[28px] md:text-[36px] font-bold text-center mb-10">
            Matching Income — How It Works
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Example 1 — Equal Match */}
            <MagicCard className="p-6" gradientSize={150}>
              <p className="text-green-400 font-bold text-[16px] mb-6 text-center">Example 1 — Equal Match</p>

              {/* Tree */}
              <div className="flex flex-col items-center">
                {/* YOU */}
                <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center text-white font-bold text-sm">
                  YOU
                </div>

                {/* vertical stem */}
                <div className="w-0.5 h-6 bg-green-500" />

                {/* horizontal branch */}
                <div className="flex w-48 items-start">
                  {/* left half: border-t + border-r → top-right corner */}
                  <div className="flex-1 h-6 border-t-2 border-r-2 border-green-500 rounded-tr-lg" />
                  {/* right half: border-t + border-l → top-left corner */}
                  <div className="flex-1 h-6 border-t-2 border-l-2 border-green-500 rounded-tl-lg" />
                </div>

                {/* two legs + nodes */}
                <div className="flex w-48 justify-between">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-0.5 h-6 bg-green-500" />
                    <div className="w-14 h-14 rounded-full bg-green-900/50 border-2 border-green-500/70 flex items-center justify-center text-white font-bold text-sm">A</div>
                    <span className="text-green-400 font-bold text-sm">$2,000</span>
                    <span className="text-xs text-gray-500">Left Leg</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-0.5 h-6 bg-green-500" />
                    <div className="w-14 h-14 rounded-full bg-green-900/50 border-2 border-green-500/70 flex items-center justify-center text-white font-bold text-sm">B</div>
                    <span className="text-green-400 font-bold text-sm">$2,000</span>
                    <span className="text-xs text-gray-500">Right Leg</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 rounded-lg bg-green-500/10 border border-green-500/20 p-3 text-center">
                <p className="text-white text-sm">When both sides match equally:<br />
                  <span className="text-green-400 font-bold">You receive a matching bonus of $100</span>
                </p>
              </div>
            </MagicCard>

            {/* Example 2 — Carry Forward */}
            <MagicCard className="p-6" gradientSize={150}>
              <p className="text-green-400 font-bold text-[16px] mb-6 text-center">Example 2 — Carry Forward</p>

              {/* Tree */}
              <div className="flex flex-col items-center">
                {/* YOU */}
                <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center text-white font-bold text-sm">
                  YOU
                </div>

                {/* vertical stem */}
                <div className="w-0.5 h-6 bg-green-500" />

                {/* horizontal branch — left green, right amber */}
                <div className="flex w-48 items-start">
                  <div className="flex-1 h-6 border-t-2 border-r-2 border-green-500 rounded-tr-lg" />
                  <div className="flex-1 h-6 border-t-2 border-l-2 border-amber-500 rounded-tl-lg" />
                </div>

                {/* two legs + nodes */}
                <div className="flex w-48 justify-between">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-0.5 h-6 bg-green-500" />
                    <div className="w-14 h-14 rounded-full bg-green-900/50 border-2 border-green-500/70 flex items-center justify-center text-white font-bold text-sm">A</div>
                    <span className="text-green-400 font-bold text-sm">$2,000</span>
                    <span className="text-xs text-gray-500">Left Leg</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-0.5 h-6 bg-amber-500" />
                    <div className="w-14 h-14 rounded-full bg-amber-900/40 border-2 border-amber-500/70 flex items-center justify-center text-white font-bold text-sm">B</div>
                    <span className="text-amber-400 font-bold text-sm">$3,000</span>
                    <span className="text-xs text-gray-500">Right Leg</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-center">
                <p className="text-white text-sm">
                  When $2,000 matched → <span className="text-green-400 font-bold">$100 bonus</span>
                  <br />
                  <span className="text-amber-400 font-bold">$1,000</span> carries forward to next cycle
                </p>
              </div>
            </MagicCard>

          </div>
        </div>
      </div>
    </div>
  );
}
