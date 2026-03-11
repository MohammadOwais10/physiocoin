import { useAccount, useReadContract } from "wagmi";
import { Address, formatEther } from "viem";
import { iocConfig } from "@/constants/contract";
import { useAppKitNetwork } from "@reown/appkit/react";

export function useContributor() {
  const { address } = useAccount();
  const { chainId } = useAppKitNetwork();

  const { data, isLoading } = useReadContract({
    ...iocConfig,
    functionName: "user2SaleType2Contributor",
    args: [address as Address, 1],
    chainId: chainId ? Number(chainId) : 56,
    query: {
      enabled: !!address,
      select(data) {
        const value = parseFloat(formatEther(data.volume));
        return value.toFixed(2);
      },
    },
  });

  return {
    spotVolume: data as string | undefined,
    isLoading,
  };
}
