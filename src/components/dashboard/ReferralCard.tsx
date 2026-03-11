"use client"
import React, { useEffect, useState } from 'react'
import { Card } from "@/components/ui/card";
import ShareModal from '../ui/ShareModal';
import { Copy, Gift, Icon } from 'lucide-react';
import { useAccount, useBlockNumber, useReadContracts } from 'wagmi';
import { toast } from 'sonner';
import { sortAddress } from '@/utils';
import { contractConfig } from '@/constants/contract';
import { useAppKitNetwork } from '@reown/appkit/react';
import { Address, formatEther, parseEther } from "viem";
import Image from "next/image";
import { useQueryClient } from '@tanstack/react-query';
export default function ReferralCard({ type }: { type?: string }) {
  const { chainId } = useAppKitNetwork()
  const { data: blockNumber } = useBlockNumber({ watch: true });
  const queryClient = useQueryClient();

  const [url, setUrl] = useState("");
  const [url1, setUrl1] = useState("");

  const { address } = useAccount();
  const copyToClipboard = () => {
    navigator.clipboard.writeText(url1).then(() => {
      toast.success("Copied")

    });
  };
  useEffect(() => {


    if (typeof window !== "undefined") {
      setUrl(`${window.location.host}/?ref=${sortAddress(address || "")}`);
      setUrl1(`${window.location.host}/?ref=${address}`);

    }
  }, [address]);

  const result = useReadContracts({
    contracts: [

      {
        ...contractConfig,
        functionName: "getReferralRewards",
        args: [address as Address],
        chainId: chainId ? Number(chainId) : 97
      },
      {
        ...contractConfig,
        functionName: 'getReferralsCount',
        args: [address as Address],
        chainId: chainId ? Number(chainId) : 97

      },
      {
        ...contractConfig,
        functionName: 'getReferrer',
        args: [address as Address],
        chainId: chainId ? Number(chainId) : 97
      },



    ],
  })

  useEffect(() => {
    queryClient.invalidateQueries({
      queryKey: result.queryKey,
    });

  }, [blockNumber, queryClient, result]);


  return (
    <div>
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2">

          <div>
            <div className="flex w-full items-center">
              <div
               
                className="p-[1px] rounded-[8px]  h-[100%] bg-gradient-to-br from-transparent via-emerald-500/80 to-transparent "
              >
                <div className="bg-[#000000] rounded-[8px] h-[60px] w-[60px] flex justify-center items-center">
                  <Gift size={40} />
                </div>
              </div>
              <div className="pl-3">
                <h3 className="text-[20px] font-[400]">Your referrals</h3>
                <p className="text-[20px] font-[700]">{result?.data?.[1]?.result ? Number(result?.data[1]?.result) : 0}</p>
              </div>
            </div>

            <div className="flex w-full items-center mt-8">
              <div
                
                className="p-[1px] rounded-[8px]  h-[100%] bg-gradient-to-br from-transparent via-emerald-500/80 to-transparent "
              >
                <div className="bg-[#000000] rounded-[8px] h-[60px] w-[60px] flex justify-center items-center">
                  <Image src="/images/home/logo.png" width={44} height={44} alt="Coin" />
                </div>
              </div>
              <div className="pl-3">
                <h3 className="text-[20px] font-[400]">Your referral earnings</h3>
                <p className="text-[20px] font-[700]">{result?.data?.[0]?.result ? Number(formatEther(BigInt(result?.data[0]?.result))).toFixed(2) : 0} Coin</p>
              </div>
            </div>

            <div className="mt-16 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent">
              <div
               
                className="p-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"
              >
                <div
                
                  className=" flex justify-between items-center"
                >
                  <p className="text-[14px] flex items-center md:text-[18px] font-[400] text-white">
                    {url} &nbsp; <Copy onClick={copyToClipboard} color="#fff" style={{ cursor: "pointer" }} />
                  </p>
                  <ShareModal referLink={url1} />
                </div>
              </div>
            </div>
          </div>

          {type === "image" && (
            <div className="w-full flex justify-center items-center">
              <Image src="/images/home/logo.png" width={300} height={300} alt="Coin" />
            </div>
          )}

        </div>

      </Card>
    </div>
  )
}
