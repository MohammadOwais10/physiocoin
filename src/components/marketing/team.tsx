"use client";
import React from "react";
import { MagicCard } from "../ui/magic-card";

const globalLeaders = [
  {
    name: "Ryan Mitchell",
    role: "CEO",
    description: "Leading the global vision and strategic direction of Physio Coin toward a trusted and scalable digital financial ecosystem.",
  },
  {
    name: "Mark Sullivan",
    role: "CTO",
    description: "Driving the technical architecture and blockchain innovation behind Physio Coin's high-performance, secure infrastructure.",
  },
];

const coreTeam = [
  {
    name: "Satish Sharma",
    role: "India Lead Specialist",
    description: "Leading regional operations and community growth across the Indian market.",
  },
  {
    name: "Baljinder Singh",
    role: "Finance & Operation Manager",
    description: "Managing financial operations and ensuring sustainable growth of the project.",
  },
  {
    name: "Narendra Kumar",
    role: "Product Innovation Specialist",
    description: "Driving innovation and developing cutting-edge blockchain solutions.",
  },
  {
    name: "Sohan Kumar",
    role: "Customer Relation Expert",
    description: "Ensuring exceptional customer experience and building strong community relationships.",
  },
  {
    name: "Krishan Kumar",
    role: "Marketing Strategy Consulting",
    description: "Developing comprehensive marketing strategies to drive global adoption.",
  },
];

export default function Team({ id }: { id: string }) {
  return (
    <div id={id} className="bg-transparent text-white py-10 md:py-20">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Meet The Creators
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300 mb-4">
            Our creators bring together innovation, blockchain expertise, and a strong vision to make Physio a trusted digital financial ecosystem.
          </p>
          <p data-aos="fade-up" className="text-left sm:text-center max-w-5xl mx-auto text-[16px] sm:text-[20px] text-gray-400">
            Driven by technology, transparency, and community value, the creators of Physio are shaping a fast, secure, and scalable blockchain ecosystem for the future of digital finance.
          </p>
        </div>

        {/* Worldwide Leadership */}
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-5 text-center">Worldwide Head Leadership Team</p>
        <div className="flex flex-col sm:flex-row justify-center gap-6 mb-14">
          {globalLeaders.map((member, index) => (
            <MagicCard key={index} className="p-6 w-full sm:max-w-xs" gradientSize={150}>
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-900 rounded-full mb-4 flex items-center justify-center">
                  <span className="text-xl font-bold text-white">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <h3 className="text-[20px] font-bold mb-1 text-white">{member.name}</h3>
                <p className="text-green-400 font-semibold text-sm mb-3">{member.role}</p>
                <p className="text-gray-300 text-sm leading-relaxed">{member.description}</p>
              </div>
            </MagicCard>
          ))}
        </div>

        {/* Core Community Members */}
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-5 text-center">Core Community Members — India</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coreTeam.map((member, index) => (
            <MagicCard key={index} className="p-6 h-full" gradientSize={150}>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-900 rounded-full mb-4 flex items-center justify-center">
                  <span className="text-lg font-bold text-white">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <h3 className="text-[18px] font-bold mb-1 text-white">{member.name}</h3>
                <p className="text-green-500 font-semibold text-sm mb-3">{member.role}</p>
                <p className="text-gray-300 text-sm leading-relaxed">{member.description}</p>
              </div>
            </MagicCard>
          ))}
        </div>
      </div>
    </div>
  );
}
