"use client";
import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Image from "next/image";

const roadmapData = [
  { quarter: "Concept Development", milestone: "Phase 1", description: "Laying the Foundation - Smart contract development, sustainable tokenomics, and initial brand positioning", color: "radial-gradient(94.42% 94.42% at 85.49% 9%, #FFD328 0%, #FFA700 100%)", img: "/images/roadmap/raodline.png", translate: "-translate-x-[11%]", textColor: "text-[#06ce03]" },
  { quarter: "Project Launch", milestone: "Phase 2", description: "From Vision to Reality - Smart contract deployed and token launched in transparent manner", color: "radial-gradient(94.42% 94.42% at 85.49% 9%, #FFD328 0%, #FFA700 100%)", img: "/images/roadmap/roadlineleft.png", translate: "-translate-x-[96%]", textColor: "text-[#06ce03]" },
  { quarter: "Community Growth", milestone: "Phase 3", description: "Public token sales, staking programs, and DEX listing to expand adoption", color: "radial-gradient(94.42% 94.42% at 85.49% 9%, #FFD328 0%, #FFA700 100%)", img: "/images/roadmap/raodline.png", translate: "-translate-x-[11%]", textColor: "text-[#06ce03]" },
  { quarter: "Token Listing & Security", milestone: "Phase 4", description: "Building Trust - Major platform listings, smart contract audits, and media outreach", color: "radial-gradient(94.42% 94.42% at 85.49% 9%, #FFD328 0%, #FFA700 100%)", img: "/images/roadmap/roadlineleft.png", translate: "-translate-x-[96%]", textColor: "text-[#06ce03]" },
  { quarter: "Project Upgradation", milestone: "Phase 5", description: "Ecosystem Expansion - Large exchange listings, wallet app launch, partnerships, and global expansion", color: "radial-gradient(94.42% 94.42% at 85.49% 9%, #FFD328 0%, #FFA700 100%)", img: "/images/roadmap/raodline.png", translate: "-translate-x-[11%]", textColor: "text-[#06ce03]" },
  { quarter: "Future Development", milestone: "Long-Term Vision", description: "Proprietary blockchain, Physio Exchange, and international digital payment solutions", color: "radial-gradient(94.42% 94.42% at 85.49% 9%, #FFD328 0%, #FFA700 100%)", img: "/images/roadmap/roadlineleft.png", translate: "-translate-x-[96%]", textColor: "text-[#06ce03]" }
];

const RoadmapSection = ({ id }: { id: string }) => {
  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  return (
    <div id={id} className=" min-h-screen text-white flex flex-col items-start sm:items-center py-[50px] md:pt-[100px] ">
      <h2 data-aos="fade-right" className="text-[40px] sm:text-[64px] font-[700] mb-4">Roadmap</h2>
      <p data-aos="fade-left" className="text-left sm:text-center max-w-5xl mb-12 text-white text-[18px] sm:text-[24px] font-[500]">
        Physio Coin is committed to creating a reliable infrastructure that allows individuals and enterprises to transact, build, and grow confidently in the decentralized economy.
      </p>

      <div className="relative flex flex-col items-start sm:items-center w-full">
        <div className="absolute top-0 bottom-0 w-1 border-l-2 border-white border-dashed" style={{ background: "transparent" }} />
        
        {roadmapData.map((item, index) => (
          <div key={index} className="flex items-center w-full max-w-2xl mb-8 relative" data-aos={index % 2 === 0 ?"fade-right":"fade-left" } >
            <div 
              style={{ background: item.color }} 
              className="w-6 h-6 rounded-full absolute left-0 sm:left-1/2 transform -translate-x-1/2 z-10"
            />
            <Image src={item.img} width={20} height={200} alt="" className={`hidden sm:block absolute left-0 sm:left-1/2 transform ${item.translate} z-1`} />
            <Image src="/images/roadmap/raodline.png" width={20} height={200} alt="" className="block sm:hidden absolute left-0 sm:left-1/2 transform -translate-x-[11%] z-1" />

            <div 
              style={{
                border: "1px solid #015100",
                background: "linear-gradient(180deg, #015100 0%, rgba(40, 101, 255, 0) 100%)"
              }}
              className={`w-[285px] p-4 rounded-lg shadow-lg transition-all duration-300 ease-in-out 
                ${index % 2 === 0 ? "ml-auto" : "mr-auto"} hidden sm:block`}
            >
              <div className="bg-black h-[40px] rounded-[6px] text-center flex justify-center items-center">
                <h3 className={`text-lg font-semibold ${item.textColor}`}>{item.quarter}</h3>
              </div>
              <p className="text-[20px] font-[700] text-white text-center pt-2">{item.milestone}</p>
              <p className="text-[18px] font-[400] text-gray-300 text-center">{item.description}</p>
            </div>

            <div 
               style={{
                border: "1px solid #015100",
                background: "linear-gradient(180deg, #015100 0%, rgba(40, 101, 255, 0) 100%)"
              }}
              className={`w-[285px] p-4 rounded-lg shadow-lg transition-all duration-300 ease-in-out 
                ${index % 2 === 0 ? "ml-auto" : "ml-auto"} block sm:hidden`}
            >
              <div className="bg-black h-[40px] rounded-[6px] text-center flex justify-center items-center">
                <h3 className={`text-lg font-semibold ${item.textColor}`}>{item.quarter}</h3>
              </div>
              <p className="text-[20px] font-[700] text-white text-center pt-2">{item.milestone}</p>
              <p className="text-[18px] font-[400] text-gray-300 text-center">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RoadmapSection;
