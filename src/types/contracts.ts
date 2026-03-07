import type { Address } from "viem";

/** On-chain staking tier data from getTierList / getTier */
export interface Tier {
  returnInPercent: bigint;
  minStaked: bigint;
  lockPeriod: bigint;
  dailyRewardRateInPercent: bigint;
  isUnstakedEnabled: boolean;
  title1?: string;
}

/** On-chain staker record from user2StakerList */
export interface Staker {
  amount: bigint;
  tierId: bigint;
  startTime: bigint;
  endTime: bigint;
  lastClaimTime: bigint;
  claimedRewards: bigint;
}

/** On-chain contributor data from user2SaleType2Contributor */
export interface Contributor {
  volume: bigint;
  count: bigint;
}

/** ICO sale phase data from saleType2IcoDetail */
export interface PhaseData {
  saleRateChangeInDuration: bigint;
  startAt: bigint;
  endAt: bigint;
  minBuy: bigint;
  maxBuy: bigint;
  saleTokenAmount: bigint;
  saleQuantity: bigint;
  vesting?: {
    CycleInMinutes: bigint;
  };
}

/** On-chain contributor list item from user2SaleType2ContributorList */
export interface ContributorRecord {
  user: Address;
  amount: bigint;
  volume: bigint;
  coin: string;
  at: bigint;
}

/** On-chain claim detail from user2SaleType2ClaimableDetail */
export interface ClaimableDetail {
  lastClaimedAt: bigint;
}

/** Computed token stats used in the buy widget */
export interface CalcTokenStats {
  getToken: string;
  purchaseTokenUSD: string;
  totalTokenSupplyUSD: number;
  totalSale: string;
  purchaseToken: string;
  launchDate: bigint | undefined;
  totalContributors: number;
  tokenPriceData: number;
}
