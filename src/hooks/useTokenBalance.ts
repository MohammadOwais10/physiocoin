import { useAccount, useReadContract } from "wagmi";
import { Address, erc20Abi, formatEther } from "viem";
import { TokenContractAddress } from "@/constants/contract";

export function useTokenBalance() {
  const { address } = useAccount();
  const { data, isLoading, refetch } = useReadContract({
    abi: erc20Abi,
    address: TokenContractAddress as Address,
    functionName: "balanceOf",
    args: [address as Address],
    account: address,
    query: { enabled: !!address },
  });

  return {
    raw: data ?? BigInt(0),
    formatted: Number(formatEther(BigInt(data ?? 0))),
    isLoading,
    refetch,
  };
}
