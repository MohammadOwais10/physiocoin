import { contractConfig, iocConfig } from "@/constants/contract";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React from "react";
import { useAccount, useReadContract, useReadContracts } from "wagmi";
import { type Address, formatEther, formatUnits, parseUnits } from "viem";
import { useAppKitNetwork } from "@reown/appkit/react";
import { Skeleton } from "@/components/ui/skeleton";
import { sortAddress } from "@/utils";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import copy from "clipboard-copy";
export default function RefTable() {
  const { chainId } = useAppKitNetwork();
  const { address } = useAccount();

  const getRef = useReadContract({
    ...contractConfig,
    functionName: "getReferralsCount",
    args: [address as Address],
    chainId: chainId ? Number(chainId) : 56,
  });

  const dataRef =
    Number(getRef?.data) > 0 ? BigInt(Number(getRef.data)) : BigInt(0);

  const result = useReadContract({
    ...contractConfig,
    functionName: "getDirectReferrals",
    args: [address as Address, BigInt(0), dataRef],
    chainId: chainId ? Number(chainId) : 56,
  });

  return (
    <div>
      <div className="max-h-80 overflow-y-auto scrollbar-none">
        <Table className="min-w-full">
          <TableHeader className="sticky top-0 bg-emerald-500/10 shadow">
            <TableRow className="border-emerald-500/30">
              <TableHead className="whitespace-pre">User</TableHead>
              <TableHead className="whitespace-pre">Bonus</TableHead>
              <TableHead className="whitespace-pre">Profit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&>*:nth-child(odd)]:bg-[#000c06] [&>*:nth-child(even)]:bg-[#07070A]">
            {result.isLoading ? (
              [...Array(3)].map((_, index) => (
                <TableRow key={index} className="border-b-0">
                  {[...Array(3)].map((_, i) => (
                    <TableCell key={i} className="text-white">
                      <Skeleton className="h-6 w-24 bg-emerald-600/40 rounded-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : result?.data && result?.data?.length > 0 ? (
              result?.data.map((item: Address, index: number) => (
                <TableBodyData index={index} item={item} />
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-white py-4">
                  No Data Found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

const TableBodyData = ({ index, item }: { index: number; item: Address }) => {
  const { chainId } = useAppKitNetwork();
  const getRef = useReadContract({
    ...iocConfig,
    functionName: "user2SaleType2Contributor",
    args: [item as Address, 1],
    chainId: chainId ? Number(chainId) : 56,
    query: {
      select(data) {
        const value = parseFloat(formatEther(data.volume)) * 0.1;
        return value.toFixed(2);
      },
    },
  });

  const handleCopy = (item: string) => {
    copy(item);
    toast.success("Address copied to clipboard!");
  };
  return (
    <TableRow key={index} className="border-b-0">
      <TableCell className="text-white">
        <div className="flex items-center">
          {sortAddress(item)}&nbsp;
          <div onClick={() => handleCopy(item)} className="cursor-pointer">
            <Copy color="#fff" />
          </div>
        </div>
      </TableCell>
      <TableCell className="text-white">10%</TableCell>
      <TableCell className="text-white">
        {getRef?.data ? getRef?.data : 0} COIN
      </TableCell>
    </TableRow>
  );
};
