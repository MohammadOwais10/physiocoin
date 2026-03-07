"use client";
import * as React from "react";
import Container from "../global/container";

const logos = ["cloudfare", "coinstats", "gemini", "openAi", "cloudfare"];

const FeaturedIn = ({ id }: { id: string }) => {
  return (
    <Container>
      <div id={id} className="bg-transparent text-white py-10 w-full">
        <div className="text-left sm:text-center flex justify-center items-center">
          <div className="w-full">
            <h1
              data-aos="fade-right"
              className="text-white text-[25px] sm:text-[30px] md:text-[60px] font-[700]"
            >
              Smart Trading with Physio Coin
            </h1>
            <h3
              data-aos="fade-right"
              className="text-[#2865FF] text-[20px] md:text-[40px] font-[700]"
            >
              Maximize profits, minimize risks. Let AI do the heavy lifting
            </h3>
            <h3
              data-aos="fade-right"
              className="text-[#fff] text-[18px] sm:text-[24px] font-[500] max-w-6xl mx-auto pt-2"
            >
              Physio Coin leverages AI-driven insights to turn
              volatility into opportunity. Analyzes markets in real-time,
              automates smart trades, and keeps you ahead of the curve. Trade
              smarter with AI-powered precision!
            </h3>
          </div>
        </div>

        <h2
          data-aos="fade-right"
          className="text-center text-[39px] md:text-[50px] font-bold mb-6 mt-[90px]"
        >
          Our Partners
        </h2>

        <div className="overflow-hidden px-6">
          <div className="flex animate-marquee gap-8">
            {[...logos, ...logos].map((logo, index) => (
              <div key={index} className="flex-shrink-0 flex justify-center">
                <img
                  src={`/images/coin-icon/${logo}.svg`}
                  alt={logo}
                  className="w-[280px] h-[80px] object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
};

export default FeaturedIn;
