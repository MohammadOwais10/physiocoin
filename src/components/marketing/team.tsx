"use client";
import React from "react";
import { MagicCard } from "../ui/magic-card";

const teamMembers = [
  {
    name: "Satish Sharma",
    role: "Lead Specialist",
    description: "Leading the technical vision and strategic development of Physio Coin ecosystem",
    avatar: "/images/team/lead-specialist.jpg"
  },
  {
    name: "Baljinder Singh",
    role: "Finance & Operation Manager",
    description: "Managing financial operations and ensuring sustainable growth of the project",
    avatar: "/images/team/finance-manager.jpg"
  },
  {
    name: "Narendra Kumar",
    role: "Product Innovation Specialist",
    description: "Driving innovation and developing cutting-edge blockchain solutions",
    avatar: "/images/team/product-specialist.jpg"
  },
  {
    name: "Sohan Kumar",
    role: "Customer Relation Expert",
    description: "Ensuring exceptional customer experience and building strong community relationships",
    avatar: "/images/team/customer-expert.jpg"
  },
  {
    name: "Krishan Kumar",
    role: "Marketing Strategy Consulting",
    description: "Developing comprehensive marketing strategies to drive global adoption",
    avatar: "/images/team/marketing-consultant.jpg"
  }
];

export default function Team({ id }: { id: string }) {
  return (
    <div id={id} className="bg-transparent min-h-screen text-white py-[50px] md:py-[150px]">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 data-aos="fade-right" className="text-[40px] md:text-[64px] font-[700] mb-4">
            Our Leadership Team
          </h2>
          <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mx-auto text-[18px] sm:text-[24px] font-[500] text-gray-300 mb-8">
            Our creators bring together innovation, blockchain expertise, and a strong vision to make Physio a trusted digital financial ecosystem.
          </p>
          <p data-aos="fade-up" className="text-left sm:text-center max-w-5xl mx-auto text-[16px] sm:text-[20px] text-gray-400">
            With a focus on security, scalability, and real-world utility, they are driving Physio Coin toward global adoption and long-term growth.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {teamMembers.map((member, index) => (
            <MagicCard key={index} className="p-6 h-full" gradientSize={150}>
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-green-900 rounded-full mb-4 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <h3 className="text-[24px] font-bold mb-2 text-white">
                  {member.name}
                </h3>
                <p className="text-green-500 font-semibold mb-4">
                  {member.role}
                </p>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {member.description}
                </p>
              </div>
            </MagicCard>
          ))}
        </div>

      </div>
    </div>
  );
}
