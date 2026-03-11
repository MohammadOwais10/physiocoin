import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { iocConfig } from "@/constants/contract";
import { useAppKitNetwork } from "@reown/appkit/react";

export function useTokenPrice() {
  const { chainId } = useAppKitNetwork();
  const { data, isLoading } = useReadContract({
    ...iocConfig,
    functionName: "getSaleTokenPrice",
    args: [1],
    chainId: chainId ? Number(chainId) : 56,
  });

  return {
    raw: data ?? BigInt(0),
    formatted: Number(formatEther(BigInt(data ?? 0))),
    isLoading,
  };
}
