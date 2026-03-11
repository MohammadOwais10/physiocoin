"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import CommonButton from "@/components/ui/CommonButton";
import { StakeContractAddress, stakeConfig } from "@/constants/contract";
import { useAccount, useBlockNumber, useReadContract, useWriteContract } from "wagmi";
import { useAppKitNetwork } from "@reown/appkit/react";
import { Address, formatEther } from "viem";
import { sortAddress } from "@/utils";
import type { Staker, Tier } from "@/types";
import { format } from "date-fns";
import { toast } from "sonner";
import { extractDetailsFromError } from "@/utils/extractDetailsFromError";
import { StakeABI } from "@/app/ABI/StakeABI";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Copy } from "lucide-react";
import copy from "clipboard-copy";
import { useUserStaking } from "@/hooks/useUserStaking";


export function EarningTable() {
  const { data: blockNumber } = useBlockNumber({ watch: true });
  const { address } = useAccount();
  const { stakeList: data, isLoading, refetch } = useUserStaking();

  useEffect(() => {
    refetch();
  }, [blockNumber]);

     const handleCopy = (item: string | undefined) => {
        copy(item ?? "");
        toast.success("Address copied to clipboard!");
      };

  return (
    <div className="w-full overflow-hidden rounded-lg shadow-md">
      <div className="max-h-80 overflow-y-auto scrollbar-none">
        <Table className="min-w-full">
          {/* Table Header */}
          <TableHeader className="sticky top-0 bg-emerald-500/10">
            <TableRow className="border-emerald-500/30">
              <TableHead className="w-1/5">User</TableHead>
              <TableHead className="w-1/5">Package</TableHead>
              <TableHead className="w-1/5">Amount</TableHead>
              <TableHead className="w-1/5 whitespace-pre">Date & Time</TableHead>
              <TableHead className="w-1/5 ">Action</TableHead>
            </TableRow>
          </TableHeader>

          {/* Table Body */}
          <TableBody className="[&>*:nth-child(odd)]:bg-[#000c06] [&>*:nth-child(even)]:bg-[#07070A]">
            {isLoading ? (
              [...Array(5)].map((_, index) => (
                <TableRow key={index} className="animate-pulse border-b-0">
                  {Array(5).fill("").map((_, i) => (
                    <TableCell key={i} className="py-4">
                      <div className="h-6 bg-emerald-600/40 rounded-full w-3/4" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow className="min-h-80">
                <TableCell colSpan={8} className="text-center text-white py-6 min-h-80">
                  No Data Found
                </TableCell>
              </TableRow>
            ) : (
              data.map((item, index) => {
                const startdate = new Date(Number(item?.startTime) * 1000);
                const lastdate = new Date(Number(item?.lastClaimTime) * 1000);

                return (
                  <TableRow key={index} className="border-b-0">
                    <TableCell className="text-white whitespace-pre">
                      <div className="flex items-center">
                      {address ? sortAddress(address) : ""}&nbsp;
                      <button onClick={() => handleCopy(address)} className="cursor-pointer p-1">
                        <Copy color="#fff" size={16} />
                      </button>
                      </div>
                    </TableCell>
                    <TableCell className="text-white whitespace-pre">
                      {Number(formatEther(item?.amount)).toFixed(2)} Coin
                    </TableCell>
                   
                    <TableCell className="text-white whitespace-pre">
                      {parseFloat(formatEther(item?.claimedRewards)).toFixed(2)} Coin
                    </TableCell>
                
                    <TableCell className="text-white whitespace-pre">
                      {format(lastdate, "MMM d, yyyy, h:mm a")}
                    </TableCell>
                    <ActionSection item={item} index={index} />
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

const ActionSection = ({ item, index }: { item: Staker; index: number }) => {
  const { address } = useAccount();
  const { writeContractAsync, isPending, isSuccess, isError } =
    useWriteContract();
    const { writeContractAsync:writeContractAsyncClaim, isPending:isPendingClaim, isSuccess:isSuccessClaim, isError:isErrorClaim } =
    useWriteContract();
    const { writeContractAsync:writeContractAsyncUnstake, isPending:isPendingUnstake, isSuccess:isSuccessUnstake, isError:isErrorUnstake } =
    useWriteContract();
  const { chainId } = useAppKitNetwork();
  const tierData = useReadContract({
    ...stakeConfig,
    functionName: "getTier",
    args: [item?.tierId],
    chainId: chainId ? Number(chainId) : 56,
  });

  const handleClaim = async () => {
    try {
      const res = await writeContractAsyncClaim({
        address: StakeContractAddress,
        abi: StakeABI,
        functionName: "claimReward",
        args: [BigInt(index)],
      });

      if (res) {
        toast.success("claim successfully.");
      }
    } catch (error: any) {
      toast.error(extractDetailsFromError(error.message as string) as string);
    }
  };


  const handleRestake = async () => {
    try {
      const res = await writeContractAsync({
        address: StakeContractAddress,
        abi: StakeABI,
        functionName: "restake",
        args: [BigInt(index)],
      });

      if (res) {
        toast.success("Re-Stake successfully");
      }
    } catch (error: any) {
      toast.error(extractDetailsFromError(error.message as string) as string);
    }
  };

  const handleUnstake = async () => {
    try {
      const res = await writeContractAsyncUnstake({
        address: StakeContractAddress,
        abi: StakeABI,
        functionName: "unstake",
        args: [address as Address, BigInt(index)],
      });

      if (res) {
        toast.success("Un-Stake successfully");
      }
    } catch (error: any) {
      toast.error(extractDetailsFromError(error.message as string) as string);
    }
  };


  return (
    <TableCell className="text-white ">
      <div className="flex items-center justify-end space-x-2">
        <Button
        onClick={()=>handleClaim()}
          disabled={isPendingClaim}
          className="w-[86px] bg-black border border-emerald-500 text-white px-3 py-1 rounded-[50px] h-[50px] "
        >
         {isPendingClaim ? "Claiming...":"Claim"} 
        </Button>
        {tierData?.data?.isUnstakedEnabled && (
          <CommonButton onClick={()=>handleUnstake()} disabled={isPendingUnstake} title={`${isPendingUnstake ? "Unstaking..." : "Unstake"}`} width="100px" />
        )}
        <CommonButton
          disabled={isPending}
          onClick={() => handleRestake()}
          title={`${isPending ? "Restaking..." : "Restake"}`}
          width="100px"
        />
      </div>
    </TableCell>
  );
};


