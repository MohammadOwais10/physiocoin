"use client"
import React from "react";
import { MagicCard } from "../ui/magic-card";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import Image from "next/image";


const data = {
  supply: "710 Million",
  presalePrice: "$0.17",
  publicPrice: "$0.17",
  chartData: [
    {
      name: "Core Team",
      value: 15,
      color: "text-[#6E2CCB]",
      bg: "linear-gradient(90deg, #6E2CCB 0%, rgba(110, 44, 203, 0) 102.47%)",
      width: "169px",
    },
    {
      name: "Marketing",
      value: 15,
      color: "text-[#FD9A01]",
      bg: "linear-gradient(90deg, #FD9A01 0%, rgba(253, 154, 1, 0) 102.47%)",
      width: "169px",
    },
    {
      name: "Adv & Partner",
      value: 10,
      color: "text-[#FFBB28]",
      bg: "linear-gradient(90deg, #FFBB28 0%, rgba(255, 187, 40, 0) 102.47%)",
      width: "120px",
    },
    {
      name: "ICO",
      value: 45,
      color: "text-[#5248EF]",
      bg: "linear-gradient(90deg, #5248EF 0%, rgba(82, 72, 239, 0) 102.47%)",
      width: "247px",
    },
    {
      name: "After ICO",
      value: 15,
      color: "text-[#CD3939]",
      bg: "linear-gradient(90deg, #CD3939 0%, rgba(205, 57, 57, 0) 102.47%)",
      width: "169px",
    },
  ],
  prices: [
    { label: "Token Name", value: "Physio Coin" },
    { label: "Symbol", value: "PHYC" },
    { label: "Token Supply", value: "710 Million" },
    { label: "Token Type", value: "BEP-20" },
    { label: "Blockchain", value: "Binance Smart Chain" },
    { label: "Token Price", value: "0.17 USD" },
  ],
};



const TokenomicsPage = ({ id }: { id: string }) => {
  return (
    <div id={id} className="container mx-auto py-10 md:py-20 relative">
            <div className="absolute hidden md:flex  inset-0 bg-[radial-gradient(circle,_#ffffff15_1px,_transparent_1px)] bg-[length:24px_24px]"></div>

      <div className="text-white  flex flex-col items-center justify-center space-y-6">
        <div className="text-left sm:text-center">
          <h2
            data-aos="fade-right"
            className="text-white text-[40px] md:text-[64px] font-bold"
          >
            Tokenomics
          </h2>
          <h3
            data-aos="fade-left"
            className="text-green-500 text-[30px] md:text-[40px] font-bold"
          >
            Supply: {data.supply}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 place-items-center">
          {data.prices.map((item, index) => (
            <div
            key={index}
              data-aos="fade-right"
              style={{
                background:
                  " linear-gradient(90deg, rgba(0, 150, 0, 0) 0%, #009900 50%, rgba(0, 150, 0, 0) 100%)",
                padding: "1px",
              }}
              className="transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-lg"
            >
              <div
                key={index}
                style={{
                  background:
                    "linear-gradient(90deg, rgba(0, 100, 0, 0.3) 0%, rgba(0, 200, 0, 0.5) 50%, rgba(0, 100, 0, 0.3) 100%);",
                }}
                className="w-[305px] h-[65px] flex items-center justify-center text-white text-lg font-semibold"
              >
                <p>
                  {item.label}: {item.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 mt-20">
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md relative">
            <ResponsiveContainer width="100%" height={500}>
              <PieChart>
                <Pie
                  data={data.chartData.map((item) => ({ name: item.name, value: item.value }))}
                  cx="50%"
                  cy="50%"
                  innerRadius="40%"
                  outerRadius="70%"
                  dataKey="value"
                >
                  {data.chartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={["#00FF00", "#32CD32", "#228B22", "#008000", "#006400"][index % 5]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value}%`, "Allocation"]}
                  contentStyle={{ 
                    background: "#111", 
                    border: "1px solid #333", 
                    color: "#fff",
                    borderRadius: "8px",
                    padding: "8px 12px"
                  }}
                  labelStyle={{ color: "#fff" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: "#fff", fontSize: "14px" }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
            <Image
              src="/images/home/logo.png"
              alt="PhysioCoin"
              width={400}
              height={400}
              className="absolute pointer-events-none"
              style={{
                width: "30%",
                height: "auto",
                top: "44%",
                left: "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenomicsPage;
