/**
 * TypeScript interfaces that EXACTLY mirror backend API responses.
 * Each shape was verified against the backend controllers.
 */

// ─── Auth ────────────────────────────────────────────────────────────────────

/** Shape returned inside data.user from POST /api/auth/login */
export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  referralCode: string;
  role: 'user' | 'admin';
  isEmailVerified: boolean;
  package?: string;
  packageStatus?: string;
}

/** Full user document returned by GET /api/auth/me (data field) */
export interface UserProfile {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  referralCode: string;
  role: 'user' | 'admin';
  isEmailVerified: boolean;
  isActive: boolean;
  package?: string;
  packageStatus?: string;
  investmentAmount?: number;
  monthlyCap?: number;
  sponsorId?: { _id: string; email: string; referralCode: string } | null;
  createdAt: string;
  updatedAt: string;
}

/** POST /api/auth/login — response shape */
export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

/** POST /api/auth/signup — response shape */
export interface SignupResponse {
  success: boolean;
  message: string;
  data: {
    userId: string;
    email: string;
    firstName: string;
    lastName: string;
    referralCode: string;
  };
}

/** POST /api/auth/verify-otp — response shape (NO token, user must login) */
export interface VerifyOTPResponse {
  success: boolean;
  message: string;
  data: {
    userId: string;
    email: string;
    isEmailVerified: boolean;
  };
}

/** GET /api/auth/me — response shape */
export interface GetProfileResponse {
  success: boolean;
  data: UserProfile;
}

export interface SignupPayload {
  firstName: string;
  lastName?: string;
  email: string;
  password: string;
  referralCode?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface OTPPayload {
  email: string;
  otp: string;
}

// ─── Packages ─────────────────────────────────────────────────────────────────

/** GET /api/packages — data field is Record<PackageName, { min, max, monthlyCap }> */
export interface PackageConfig {
  min: number;
  max: number;
  monthlyCap: number;
}

export type PackagesData = Record<string, PackageConfig>;

export interface GetPackagesResponse {
  success: boolean;
  data: PackagesData;
}

/** Nested user object inside GET /api/packages/my-package */
export interface MyPackageUser {
  package: string;
  totalInvestment: number;
  monthlyCap: number;
  packageStatus: string;
  purchaseDate: string | null;
}

/** GET /api/packages/my-package — data field */
export interface UserPackageResponse {
  user: MyPackageUser;
  investments: { totalAmount: number; count: number };
  rewards: Record<string, unknown>;
}

export interface GetMyPackageResponse {
  success: boolean;
  data: UserPackageResponse;
}

/** POST /api/packages/buy — payload */
export interface PackagePurchasePayload {
  packageType: string;
  txHash: string;
  tokenContract: string;
  senderAddress: string;
}

// ─── Wallet ───────────────────────────────────────────────────────────────────

/** GET /api/wallet/balance — data field (verified against wallet.controller.js) */
export interface WalletBalance {
  totalEarnings: number;
  withdrawableBalance: number;
  rewardBalance: number;
  pairMatchingBalance: number;
  otherIncomesBalance: number;
  pendingWithdrawable: number;
  monthlyCap: {
    limit: number;
    used: number;
    remaining: number;
    percentage: number;
    status: 'available' | 'reached' | 'no_package' | 'upgrade_required';
  };
  package: {
    name: string;
    monthlyCap: number;
    status: string;
  };
  lastMonthlyReset?: string;
  currentMonth?: string;
  hasPackage: boolean;
  needsUpgrade: boolean;
}

export interface GetWalletBalanceResponse {
  success: boolean;
  data: WalletBalance;
}

export interface WalletHistoryItem {
  _id: string;
  type: string;
  amount: number;
  description?: string;
  status: string;
  createdAt: string;
  fromUser?: string;
  toUser?: string;
  txHash?: string;
}

export interface GetWalletHistoryResponse {
  success: boolean;
  data: WalletHistoryItem[];
}

// ─── Withdrawal ───────────────────────────────────────────────────────────────

/** Item shape from GET /api/withdraw/history data[] */
export interface WithdrawalItem {
  _id: string;
  userId: string;
  amount: number;
  walletAddress: string;
  status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed';
  notes?: string;
  createdAt: string;
  processedAt?: string;
  processedBy?: string;
  txHash?: string;
}

export interface GetWithdrawHistoryResponse {
  success: boolean;
  count: number;
  data: WithdrawalItem[];
}

export interface WithdrawRequestPayload {
  amount: number;
  walletAddress: string;
}

// ─── Admin ────────────────────────────────────────────────────────────────────

/** GET /api/admin/dashboard — data field (verified against admin.controller.js) */
export interface AdminDashboardData {
  users: { total: number; active: number; inactive: number };
  wallets: {
    totalRewardBalance: number;
    totalWithdrawableBalance: number;
    totalEarnings: number;
    totalMonthlyEarnings: number;
    walletCount: number;
  };
  transactions: { total: number; pending: number; confirmed: number };
  withdrawals: { total: number; pending: number; approved: number; rejected: number };
  investment: { total: number };
}

export interface GetAdminDashboardResponse {
  success: boolean;
  data: AdminDashboardData;
}

/** paginate() utility returns this shape, spread into response */
export interface PaginatedResponse<T> {
  success: boolean;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  data: T[];
  previousPage?: number;
  nextPage?: number;
}

/** User document shape returned from GET /api/admin/users */
export interface AdminUserItem {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  referralCode: string;
  role: string;
  isEmailVerified: boolean;
  isActive: boolean;
  package?: string;
  packageStatus?: string;
  investmentAmount?: number;
  monthlyCap?: number;
  sponsorId?: { _id: string; email: string; referralCode: string } | null;
  createdAt: string;
}

/** Withdrawal item from GET /api/admin/withdrawals — userId is populated */
export interface AdminWithdrawalItem {
  _id: string;
  userId: { _id: string; email: string; firstName: string; lastName: string; referralCode: string } | string;
  amount: number;
  walletAddress: string;
  status: string;
  withdrawalType?: string;
  notes?: string;
  createdAt: string;
  processedAt?: string;
  processedBy?: { _id: string; email: string } | null;
  txHash?: string;
}

/** Gift item */
export interface GiftItem {
  _id: string;
  sentBy: { _id: string; email: string; firstName: string; lastName: string } | string;
  receivedBy: { _id: string; email: string; firstName: string; lastName: string } | string;
  amount: number;
  giftType: 'bonus' | 'reward' | 'promotion' | 'custom';
  message?: string;
  adminNotes?: string;
  status: 'pending' | 'processed' | 'failed';
  processedAt?: string;
  createdAt: string;
}

/** Transaction item from GET /api/admin/transactions — userId is populated */
export interface AdminTransactionItem {
  _id: string;
  userId: { _id: string; email: string; referralCode: string } | string;
  txHash?: string;
  amount: number;
  packageType?: string;
  status: string;
  type: string;
  createdAt: string;
}

// ─── MLM ──────────────────────────────────────────────────────────────────────

export interface MLMLevelData {
  level: number;
  members: number;
  totalInvestment: number;
  earnings: number;
  users?: MLMMember[];
}

export interface MLMMember {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  referralCode: string;
  package?: string;
  investmentAmount?: number;
  createdAt: string;
}

/** Alias kept for backward compat */
export type MLMLevel = MLMLevelData;

export interface DirectReferral {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  referralCode: string;
  package?: string;
  investmentAmount?: number;
  isActive?: boolean;
  createdAt: string;
}

/** Direct pair user info from MLM pairs API */
export interface DirectPairUser {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  investmentAmount: number;
  fullName: string;
  id: string;
}

/** Direct pair data from MLM pairs API */
export interface DirectPair {
  pairNumber: number;
  leftUser?: DirectPairUser;
  rightUser?: DirectPairUser;
  individualBusiness: {
    left: number;
    right: number;
  };
  totalBusiness: {
    left: number;
    right: number;
  };
  carryForwardFromPrevious: {
    left: number;
    right: number;
  };
  pairsMatched: number;
  carryForwardFromThisPair: {
    left: number;
    right: number;
  };
  canMatch: boolean;
  remainingForNextPair: {
    left: number;
    right: number;
  };
}

/** Current month data from MLM pairs API */
export interface CurrentMonthPairs {
  leftVolume: number;
  rightVolume: number;
  matchedPairs: number;
  carryForwardLeft: number;
  carryForwardRight: number;
}

/** Response from GET /mlm/pairs */
export interface GetPairsResponse {
  success: boolean;
  message: string;
  data: {
    debug?: string;
    currentMonth?: CurrentMonthPairs;
    history?: unknown[];
    totalPairsMatched: number;
    totalRewardsEarned: number;
    directPairs: DirectPair[];
  };
}

// ─── Binary Tree ──────────────────────────────────────────────────────────────

/** Node shape returned by BinaryTreeService (name = fullName || email) */
export interface BinaryNode {
  _id: string;
  name?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  referralCode?: string;
  packageStatus?: string;
  investmentAmount?: number;
  position?: 'left' | 'right';
  left?: BinaryNode | null;
  right?: BinaryNode | null;
}

/** Shape of each item from GET /api/binary/team-members */
export interface TeamMember {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  investmentAmount?: number;
  packageStatus?: string;
  pairPosition?: string;
  createdAt: string;
}

/** Shape of each item from GET /api/binary/pair-history */
export interface PairHistoryItem {
  pairNumber: number;
  rewardEarned: number;
  timestamp: string;
  leftVolume: number;
  rightVolume: number;
  carryForwardLeft: number;
  carryForwardRight: number;
}

/** GET /api/binary/matching-status */
export interface BinaryMatchingStatus {
  leftBusiness: number;
  rightBusiness: number;
  pairsCompleted: number;
  leftRemaining: number;
  rightRemaining: number;
  nextPairLeftRequired: number;
  nextPairRightRequired: number;
  carryForwardLeft: number;
  carryForwardRight: number;
  totalPairsMatched: number;
  totalRewardsEarned: number;
}

/** GET /api/binary/team */
export interface BinaryTeamStats {
  totalMembers: number;
  totalInvestment: number;
  leftTeamSize: number;
  rightTeamSize: number;
  leftTeamInvestment: number;
  rightTeamInvestment: number;
}

/** Direct referral with position info for GET /api/binary/direct-referrals */
export interface DirectReferralWithPosition {
  id: string;
  name: string;
  email: string;
  currentPosition: 'left' | 'right';
  parentId: string;
  isDirectChild: boolean;
  investmentAmount: number;
}

/** Current placement info for GET /api/binary/direct-referrals */
export interface CurrentPlacement {
  left?: {
    id: string;
    name: string;
  };
  right?: {
    id: string;
    name: string;
  };
}

/** Response from GET /api/binary/direct-referrals */
export interface GetDirectReferralsResponse {
  success: boolean;
  data: {
    referrals: DirectReferralWithPosition[];
    currentPlacement: CurrentPlacement;
  };
}

/** Request payload for PUT /api/binary/update-placement */
export interface UpdatePlacementPayload {
  referralId: string;
  position: 'left' | 'right';
}

/** Response from PUT /api/binary/update-placement */
export interface UpdatePlacementResponse {
  success: boolean;
  message: string;
  data: {
    referralId: string;
    oldPosition: 'left' | 'right';
    newPosition: 'left' | 'right';
    parentId: string;
  };
}

// ─── PHYC Token ────────────────────────────────────────────────────────────────

export interface PHYStake {
  id: string;
  amount: number;
  USDValue: number;
  // API response fields
  duration?: number;
  lockPeriod?: number;
  apy?: number;
  rewardRate?: number;
  createdAt: string;
  startDate?: string;
  nextRewardDate?: string;
  unlockDate?: string;
  endDate?: string;
  earnedRewards?: number;
  totalRewards?: number;
  remainingDays?: number;
  status?: 'active' | 'completed' | 'unlocked';
  // Legacy boolean fields for backward compatibility
  isActive?: boolean;
  isCompleted?: boolean;
  isUnlocked?: boolean;
  isRewardDue?: boolean;
  autoRestake?: boolean;
  rewardCount?: number;
  lastRewardDate?: string;
  daysUntilNextReward?: number;
  totalValue?: number;
}

export interface PHYReward {
  id: string;
  stakingId: string;
  rewardAmount: number;
  rewardDate: string;
  rewardType: 'staking' | 'compound' | 'bonus';
  restaked: boolean;
  withdrawn: boolean;
  withdrawalDate?: string;
  restakeDate?: string;
  apr: number;
  lockPeriod: number;
  stakeAmount: number;
  usdValue: number;
  daysSinceReward: number;
}

/** POST /phy/buy-tokens — buy using internal wallet balance */
export interface PHYBuyFromBalancePayload {
  amount: number;
  useFullBalance: boolean;
}

/** POST /phy/buy-usdt — buy PHYC tokens via on-chain USDT transfer */
export interface PHYBuyUSDTPayload {
  txHash: string;
  tokenContract: string;
  senderAddress: string;
}

export interface PHYStakePayload {
  amount: number;
  lockPeriod?: number;
  autoRestake?: boolean;
}

export interface PHYWithdrawPayload {
  amount: number;
  walletAddress: string;
  withdrawalType?: 'balance' | 'rewards';
}

// ─── Staking ────────────────────────────────────────────────────────────────────

/** Stake object from staking APIs */
export interface Stake {
  id: string;
  amount: number;
  startDate: string;
  endDate: string;
  totalReturn: number;
  withdrawnAmount: number;
  isActive: boolean;
  packageType: string;
  transactionHash: string;
  roiAccrued: number;
  elapsedMonths: number;
  remainingDays: number;
  totalPotentialROI: number;
  availableForWithdrawal: number;
  withdrawalPercentage: number;
  createdAt: string;
  tokenRewards?: {
    roiPhy: string;
    availablePhy: string;
    totalReturnPhy: string;
  };
  // Legacy fields for compatibility
  lockPeriod?: number;
  apy?: number;
  status?: 'active' | 'completed' | 'unlocked';
  totalROI?: number;
  withdrawalStage?: 'locked' | 'partial_unlocked' | 'fully_unlocked';
  unlockDate?: string;
}

/** GET /api/staking/summary response */
export interface GetStakingSummaryResponse {
  success: boolean;
  data: {
    totalInvested: number;
    totalROI: number;
    totalWithdrawn: number;
    activeStakes: number;
    totalAvailable: number;
    netProfit: number;
    activeStakesCount: number;
    totalStakesCount: number;
    stakes: Stake[];
    tokenRewards?: {
      phyPrice: number;
      conversionRate: string;
      totalROIPhy: string;
      totalAvailablePhy: string;
      totalWithdrawnPhy: string;
      netProfitPhy: string;
    };
  };
}

/** GET /api/staking/history response */
export interface GetStakingHistoryResponse {
  success: boolean;
  data: {
    stakes: Stake[];
    count: number;
  };
}

/** Withdrawal rules object */
export interface WithdrawalRules {
  partialUnlockPercentage: number;
  fullUnlockAfterMonths: number;
  earlyWithdrawalPenalty: number;
}

/** GET /api/staking/:stakingId/available-withdrawal response */
export interface GetAvailableWithdrawalResponse {
  success: boolean;
  data: {
    stakeId: string;
    totalInvested: number;
    totalROI: number;
    totalReturn: number;
    withdrawnAmount: number;
    availableForWithdrawal: number;
    withdrawalStage: string;
    elapsedMonths: number;
    remainingDays: number;
    withdrawalRules: WithdrawalRules;
    phyConversion?: {
      usdtAmount: number;
      phyPrice: number;
      phyTokens: string;
    };
  };
}

/** POST /api/staking/withdrawal-request payload */
export interface WithdrawalRequestPayload {
  stakingId: string;
  amount: number;
  walletAddress: string;
  notes?: string;
}

/** Withdrawal request object */
export interface WithdrawalRequest {
  id: string;
  userId: string;
  stakingId: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
  walletAddress: string;
  notes?: string;
  daysSinceRequest: number;
  processedAt?: string;
  processedBy?: string;
  transactionHash?: string;
  adminNotes?: string;
  rejectionReason?: string;
}

/** POST /api/staking/withdrawal-request response */
export interface CreateWithdrawalRequestResponse {
  success: boolean;
  message: string;
  data: WithdrawalRequest & {
    phyConversion?: {
      phyTokens: string;
    };
  };
}

/** GET /api/staking/withdrawal-history query params */
export interface GetWithdrawalHistoryParams {
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  page?: number;
  limit?: number;
}

/** GET /api/staking/withdrawal-history response */
export interface GetWithdrawalHistoryResponse {
  success: boolean;
  data: {
    withdrawals: WithdrawalRequest[];
    summary: {
      totalRequested: number;
      pendingCount: number;
      approvedCount: number;
      rejectedCount: number;
      totalApproved: number;
      totalRejected: number;
      pendingAmount: number;
    };
  };
}

/** POST /api/staking/update-roi response */
export interface UpdateROIResponse {
  success: boolean;
  message: string;
  data: {
    updatedStakes: Stake[];
    count: number;
  };
}

// ─── Admin Staking ───────────────────────────────────────────────────────────────

/** GET /api/staking/admin/pending-withdrawals response */
export interface GetPendingWithdrawalsResponse {
  success: boolean;
  data: {
    withdrawals: {
      id: string;
      amount: number;
      status: 'PENDING';
      requestedAt: string;
      walletAddress: string;
      notes?: string;
      userId: {
        username: string;
        email: string;
        _id: string;
      };
      stakingId: {
        amount: number;
        packageType: string;
        startDate: string;
      };
    }[];
    summary: {
      totalCount: number;
      totalAmount: number;
    };
  };
}

/** POST /api/staking/admin/approve-withdrawal/:withdrawalId payload */
export interface ApproveWithdrawalPayload {
  transactionHash?: string;
  adminNotes?: string;
}

/** POST /api/staking/admin/approve-withdrawal/:withdrawalId response */
export interface ApproveWithdrawalResponse {
  success: boolean;
  message: string;
  data: WithdrawalRequest & {
    phyConversion?: {
      phyTokens: string;
    };
    phyCreditResult?: {
      success: boolean;
      phyTokens: number;
    };
  };
}

/** POST /api/staking/admin/reject-withdrawal/:withdrawalId payload */
export interface RejectWithdrawalPayload {
  rejectionReason: string;
  adminNotes?: string;
}

/** POST /api/staking/admin/reject-withdrawal/:withdrawalId response */
export interface RejectWithdrawalResponse {
  success: boolean;
  message: string;
  data: WithdrawalRequest;
}

/** GET /api/staking/admin/processed-withdrawals query params */
export interface GetProcessedWithdrawalsParams {
  status?: 'APPROVED' | 'REJECTED';
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

/** GET /api/staking/admin/processed-withdrawals response */
export interface GetProcessedWithdrawalsResponse {
  success: boolean;
  data: {
    withdrawals: {
      id: string;
      amount: number;
      status: 'APPROVED' | 'REJECTED';
      requestedAt: string;
      processedAt?: string;
      processedBy?: {
        username: string;
        email: string;
      };
      transactionHash?: string;
      adminNotes?: string;
      rejectionReason?: string;
      userId: {
        username: string;
        email: string;
        _id: string;
      };
      stakingId: {
        amount: number;
        packageType: string;
        startDate: string;
      };
    }[];
    summary: {
      totalCount: number;
      approvedCount: number;
      rejectedCount: number;
      totalApproved: number;
      totalRejected: number;
    };
  };
}

/** GET /api/staking/admin/system-stats response */
export interface GetSystemStatsResponse {
  success: boolean;
  data: {
    staking: {
      totalStaked: number;
      totalROI: number;
      activeStakes: number;
      totalStakes: number;
    };
    withdrawals: {
      totalRequests: number;
      pendingCount: number;
      approvedCount: number;
      rejectedCount: number;
      totalApproved: number;
      totalRejected: number;
      pendingAmount: number;
    };
    totalSystemValue: number;
    netSystemProfit: number;
  };
}

/** GET /api/staking/admin/users-with-stakes response */
export interface GetUsersWithStakesResponse {
  success: boolean;
  data: {
    users: {
      _id: string;
      username: string;
      email: string;
      totalInvested: number;
      totalROI: number;
      totalWithdrawn: number;
      activeStakes: number;
      totalStakes: number;
    }[];
    summary: {
      totalUsers: number;
      totalInvested: number;
      totalROI: number;
      totalWithdrawn: number;
      activeStakes: number;
      totalStakes: number;
    };
  };
}

/** GET /api/staking/admin/user/:userId/stakes response */
export interface GetUserStakingDetailsResponse {
  success: boolean;
  data: {
    user: {
      id: string;
      username: string;
      email: string;
    };
    stakes: Stake[];
    withdrawalHistory: {
      id: string;
      amount: number;
      status: 'PENDING' | 'APPROVED' | 'REJECTED';
      requestedAt: string;
      processedAt?: string;
      transactionHash?: string;
    }[];
    summary: {
      totalRequested: number;
      pendingCount: number;
      approvedCount: number;
      rejectedCount: number;
    };
  };
}

/** GET /api/staking/phy-balance response */
export interface GetPhyBalanceResponse {
  success: boolean;
  data: {
    totalPhyBalance: number;
    stakingPhyTokens: number;
    stakingTransactions: {
      amount: number;
      description: string;
      createdAt: string;
      usdtAmount?: number;
      phyPrice?: number;
    }[];
  };
}
