import { useReadContract } from "wagmi";
import { stakeConfig } from "@/constants/contract";
import { useAppKitNetwork } from "@reown/appkit/react";
import type { Tier } from "@/types";

export function useStakingTiers() {
  const { chainId } = useAppKitNetwork();

  const { data: totalTierLength, isLoading: isTotalLoading } = useReadContract({
    ...stakeConfig,
    functionName: "totalTierLenth",
    chainId: chainId ? Number(chainId) : 56,
  });

  const { data: tiers, isLoading: isTiersLoading, refetch } = useReadContract({
    ...stakeConfig,
    functionName: "getTierList",
    args: [BigInt(0), BigInt(totalTierLength || 0)],
    chainId: chainId ? Number(chainId) : 56,
    query: { enabled: totalTierLength !== undefined },
  });

  return {
    tiers: (tiers ?? []) as unknown as Tier[],
    isLoading: isTotalLoading || isTiersLoading,
    refetch,
  };
}
