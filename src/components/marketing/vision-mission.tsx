"use client";
import React from "react";
import { MagicCard } from "../ui/magic-card";
import { Globe, ArrowLeftRight, ShieldCheck, Sprout } from "lucide-react";

const visionPoints = [
  {
    icon: Globe,
    title: "Global Digital Ecosystem",
    description: "Remove barriers between traditional finance and decentralized finance"
  },
  {
    icon: ArrowLeftRight,
    title: "Borderless Transactions",
    description: "Enable borderless digital transactions with ultra-fast speeds and minimal costs"
  },
  {
    icon: ShieldCheck,
    title: "Trust & Security",
    description: "Build trust through transparency and secure infrastructure"
  },
  {
    icon: Sprout,
    title: "Economic Opportunities",
    description: "Create economic opportunities through blockchain adoption"
  }
];

const features = [
  "Ultra-fast transaction speeds",
  "Minimal transaction costs", 
  "Strong network security",
  "Practical real-world applications"
];

const blockchainInfo = [
  {
    title: "Built on Binance Smart Chain",
    description: "Physio Coin is a native cryptocurrency token built on the Binance Smart Chain (BSC) network. BSC is one of the most popular and widely used blockchain networks in the world today.",
    features: [
      "Very low transaction fees",
      "Much faster processing speeds compared to older networks like Ethereum",
      "Supports thousands of decentralized applications (DApps)",
      "Can interact with other blockchain networks and assets"
    ]
  },
  {
    title: "Proof of Staked Authority (PoSA)",
    description: "BSC uses a consensus system called Proof of Staked Authority (PoSA). This system keeps the network safe, stable, and fast by using trusted validators who verify every transaction on the blockchain.",
    features: [
      "The network can handle growing transaction volumes without slowing down",
      "Every transaction is checked and confirmed by trusted network validators",
      "No single person or company controls the network - decentralized"
    ]
  }
];

export default function VisionMission({ id }: { id: string }) {
  return (
    <div id={id} className="bg-transparent min-h-screen text-white py-[50px] md:pt-[150px]">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Vision & Mission
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300 mb-8">
            Physio Coin envisions a world where digital assets empower communities, strengthen businesses, and unlock financial freedom without limitations.
          </p>
        </div>

        {/* Vision Points */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {visionPoints.map((point, index) => {
            const Icon = point.icon;
            return (
              <MagicCard key={index} className="p-6 h-full" gradientSize={150}>
                <div className="flex flex-col items-center text-center">
                  <div className="mb-4 text-green-400">
                    <Icon size={32} />
                  </div>
                  <h3 className="text-[20px] font-bold mb-3 text-white">
                    {point.title}
                  </h3>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {point.description}
                  </p>
                </div>
              </MagicCard>
            );
          })}
        </div>

        {/* Key Features */}
        <div className="mb-20">

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, index) => (
              <MagicCard key={index} className="p-4 text-center">
                <div className="w-3 h-3 bg-green-400 rounded-full mx-auto mb-3"></div>
                <p className="text-white font-medium">{feature}</p>
              </MagicCard>
            ))}
          </div>
        </div>

        {/* Blockchain Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {blockchainInfo.map((info, index) => (
            <MagicCard key={index} className="p-6" gradientSize={150}>
              <h3 className="text-[24px] font-bold mb-4 text-green-400">
                {info.title}
              </h3>
              <p className="text-gray-300 mb-6 leading-relaxed">
                {info.description}
              </p>
              <div className="space-y-3">
                {info.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </MagicCard>
          ))}
        </div>

        {/* Mission Statement */}
        <div className="text-center">
          <MagicCard className="p-12 bg-gradient-to-r from-green-600/20 to-green-600/20">
            <h3 className="text-[32px] font-bold mb-6 text-white">
              Our Mission
            </h3>
            <p className="text-[18px] text-gray-300 max-w-3xl mx-auto leading-relaxed mb-6">
              Our mission is to build a scalable and secure blockchain-powered financial framework that delivers practical solutions for the modern digital economy.
            </p>
            <p className="text-[16px] text-gray-400 max-w-2xl mx-auto">
              By building on BSC, Physio Coin gives users a smooth experience for trading, payments, and future blockchain services — all without paying high fees or waiting long for transactions to complete.
            </p>
            <div className="mt-8 pt-6 border-t border-gray-600">
              <p className="text-[20px] text-white font-medium">
                In simple words: Physio Coin runs on a network that is built to last — reliable, secure, and ready for the future of digital finance
              </p>
            </div>
          </MagicCard>
        </div>
      </div>
    </div>
  );
}
