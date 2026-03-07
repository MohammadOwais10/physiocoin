"use client";

import InnerTab from "./InnerTab";
import { useState } from "react";

const CoinCalculate = () => {
  const [value, setValue] = useState("");
  const [value1, setValue1] = useState<number[]>([0.05]);
  const [selectedCurrency, setSelectedCurrency] = useState("0.05");

  return (
    <div className="p-6 max-sm:p-2">
      <div className="text-center">
        <p className="text-white text-xl md:text-3xl">
          Calculate your profits on coin launch
        </p>
      </div>

      <div className="mt-6">
        <p className="text-white">
          Enter how much coins you have in the input below.
        </p>
        <div
          data-aos="fade-down"
          style={{
            background:
              "linear-gradient(180deg, rgba(166, 166, 166, 0) 0%, #A6A6A6 50%, rgba(166, 166, 166, 0) 100%)",
            backdropFilter: "blur(0.87px)",
          }}
          className="rounded-[8px] w-full p-[1px] mt-2"
        >
          <div className="flex bg-[#15171C] rounded-[8px] p-4">
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="bg-transparent text-white w-full outline-none"
              placeholder="0.00 Coin"
            />
          </div>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-white">USD Amount</p>
        <div
          style={{
            background:
              "linear-gradient(180deg, rgba(166, 166, 166, 0) 0%, #A6A6A6 50%, rgba(166, 166, 166, 0) 100%)",
            backdropFilter: "blur(0.87px)",
          }}
          className="rounded-[8px] w-full p-[1px] mt-2"
        >
          <div className="flex bg-[#15171C] rounded-[8px] p-4">
            <input
              value={
                value && value1
                  ? `${
                      Number(value) *
                      Number(
                        selectedCurrency && Number(value1) <= 0.05
                          ? selectedCurrency
                          : value1
                      )
                    }`
                  : "$0.00"
              }
              className="bg-transparent text-white w-full outline-none"
              placeholder="0.00 Coin"
              readOnly
            />
          </div>
        </div>
      </div>

      <InnerTab
        setValue={setValue1}
        selectedCurrency={selectedCurrency}
        setSelectedCurrency={setSelectedCurrency}
      />
    </div>
  );
};

export default CoinCalculate;
