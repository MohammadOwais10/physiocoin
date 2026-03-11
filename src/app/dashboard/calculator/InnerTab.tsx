import Slidercoin from "./slidercoin";
import { SetStateAction, useState } from "react";
import { useReadContract } from "wagmi";
import { iocConfig } from "@/constants/contract";
import { useAppKitNetwork } from "@reown/appkit/react";
import { formatEther } from "viem";

const InnerTab = ({
  setValue,
  selectedCurrency,
  setSelectedCurrency,
}: {
  setValue: (v: number[]) => void;
  selectedCurrency: string;
  setSelectedCurrency: (v: string) => void;
}) => {
  const [selectedLable] = useState("Pre-Sale");
  const { chainId } = useAppKitNetwork();

  const tokenPrice = useReadContract({
    ...iocConfig,
    functionName: "getSaleTokenPrice",
    args: [1],
    chainId: chainId ? Number(chainId) : 56,
  });

  return (
    <>
      <div />
      <div
        className="p-6 mx-auto w-[400px] max-sm:w-full rounded-[20px] border border-[#1D1D20] my-8 max-sm:mt-8 bg-gradient-to-r from-emerald-500/60 to-emerald-600/30"
      >
        <div className="flex items-center gap-8 justify-center">
          <div>
            <p className="text-white">{selectedLable}</p>
            <p className="text-white text-[20px] font-medium">$0.01</p>
          </div>
          <div className="w-[1px] bg-white h-[50px]" />
          <div>
            <p className="text-white">Current Price</p>
            <p className="text-white text-[20px] font-medium">
              ${Number(formatEther(BigInt(tokenPrice?.data ?? 0)))}
            </p>
          </div>
        </div>
      </div>

      <Slidercoin setValue={setValue} />
    </>
  );
};

export default InnerTab;
