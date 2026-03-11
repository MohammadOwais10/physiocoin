import { useAccount, useReadContract } from "wagmi";
import { Address } from "viem";
import { contractConfig } from "@/constants/contract";
import { useAppKitNetwork } from "@reown/appkit/react";

export function useReferrer() {
  const { address } = useAccount();
  const { chainId } = useAppKitNetwork();

  const { data, isLoading } = useReadContract({
    ...contractConfig,
    functionName: "getReferrer",
    args: [address as Address],
    chainId: chainId ? Number(chainId) : 56,
    query: { enabled: !!address },
  });

  return {
    referrer: data as Address | undefined,
    isLoading,
  };
}
