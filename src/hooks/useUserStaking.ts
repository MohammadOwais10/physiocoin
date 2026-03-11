import { useAccount, useReadContract } from "wagmi";
import { Address } from "viem";
import { stakeConfig } from "@/constants/contract";
import { useAppKitNetwork } from "@reown/appkit/react";
import type { Staker } from "@/types";

export function useUserStaking() {
  const { address } = useAccount();
  const { chainId } = useAppKitNetwork();

  const { data: stakerInfo, isLoading: isStakerLoading } = useReadContract({
    ...stakeConfig,
    functionName: "user2Staker",
    args: [address as Address],
    chainId: chainId ? Number(chainId) : 56,
    query: { enabled: !!address },
  });

  const { data: totalStakeLength } = useReadContract({
    ...stakeConfig,
    functionName: "totalStakedLengthForUser",
    args: [address as Address],
    chainId: chainId ? Number(chainId) : 56,
    query: { enabled: !!address },
  });

  const { data: stakeList, isLoading: isListLoading, refetch } = useReadContract({
    ...stakeConfig,
    functionName: "user2StakerList",
    args: [address as Address, BigInt(0), BigInt(totalStakeLength || 0)],
    chainId: chainId ? Number(chainId) : 56,
    query: { enabled: !!address && totalStakeLength !== undefined },
  });

  return {
    stakerInfo: stakerInfo as unknown as Staker | undefined,
    stakeList: (stakeList ?? []) as unknown as Staker[],
    isLoading: isStakerLoading || isListLoading,
    refetch,
  };
}
