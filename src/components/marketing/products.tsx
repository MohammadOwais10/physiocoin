"use client";
import React from "react";
import { MagicCard } from "../ui/magic-card";
import { CreditCard, TrendingUp, Wallet } from "lucide-react";

const products = [
  {
    icon: CreditCard,
    title: "Physio International Payment Card",
    description: "Physio is launching an international digital payment card.",
    features: [
      "Buy anything online from anywhere",
      "Highly secure card with protected metal chip",
      "Work with multiple currencies",
      "Card issued by Visa or Mastercard"
    ],
    color: "text-green-500"
  },
  {
    icon: TrendingUp,
    title: "Physio Exchange",
    description: "Physio launching its own international crypto exchange to buy and sell cryptocurrencies.",
    features: [
      "Buy and Sell Physio coin",
      "Trade with Top cryptocurrencies",
      "Highly secured wallet",
      "Easy deposit & withdrawal"
    ],
    color: "text-green-500"
  },
  {
    icon: Wallet,
    title: "Physio Crypto Wallet",
    description: "Physio crypto wallet is a smartphone app that enables users to buy/sell, store and stake Physio tokens & other cryptocurrencies.",
    features: [
      "256-bit encrypted security",
      "Deposit and withdraw tokens",
      "Store or stake tokens"
    ],
    color: "text-green-500"
  }
];

const withdrawalInfo = [
  { label: "Minimum Withdrawal", value: "10$" },
  { label: "Withdrawal Charge", value: "10%" },
  { label: "Withdrawals Available", value: "24*7" }
];

export default function Products({ id }: { id: string }) {
  return (
    <div id={id} className="bg-transparent text-white py-10">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Our Products
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300">
            Complete ecosystem of financial products designed for the future of digital transactions
          </p>
        </div>

        {/* Product Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {products.map((product, index) => {
            const Icon = product.icon;
            return (
              <MagicCard key={index} className="p-6 h-full" gradientSize={150}>
                <div className="flex flex-col h-full">
                  <div className={`mb-4 ${product.color}`}>
                    <Icon size={48} />
                  </div>
                  <h3 className="text-[24px] font-bold mb-4 text-white">
                    {product.title}
                  </h3>
                  <p className="text-gray-300 mb-6 flex-grow">
                    {product.description}
                  </p>
                  <div className="space-y-2">
                    {product.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </MagicCard>
            );
          })}
        </div>


      </div>
    </div>
  );
}
