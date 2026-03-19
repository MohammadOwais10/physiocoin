import { api } from '@/lib/api';
import type { PHYBuyFromBalancePayload, PHYBuyUSDTPayload, PHYStakePayload, PHYWithdrawPayload } from '@/types/backend';

export const phyService = {
  getTokenInfo: () => api.get('/phy/token-info').then((r) => r.data),
  // Buy tokens using internal wallet balance
  buyTokens: (payload: PHYBuyFromBalancePayload) =>
    api.post('/phy/buy-tokens', payload).then((r) => r.data),
  // Buy with on-chain USDT — backend expects { txHash, tokenContract, senderAddress }
  buyUSDT: (payload: PHYBuyUSDTPayload) =>
    api.post('/phy/buy-usdt', payload).then((r) => r.data),
  getWallet: () => api.get('/phy/wallet').then((r) => r.data),
  getPortfolio: () => api.get('/phy/portfolio').then((r) => r.data),
  stake: (payload: PHYStakePayload) => api.post('/phy/stake', payload).then((r) => r.data),
  getStakes: () => api.get('/phy/stakes').then((r) => r.data),
  restake: (stakingId: string) => api.post('/phy/restake', { stakingId }).then((r) => r.data),
  unlock: (stakingId: string) => api.post('/phy/unlock', { stakingId }).then((r) => r.data),
  toggleAutoRestake: (stakingId: string, enable: boolean) =>
    api.post('/phy/auto-restake', { stakingId, enable }).then((r) => r.data),
  getRewards: () => api.get('/phy/rewards').then((r) => r.data),
  getUnclaimedRewards: () => api.get('/phy/rewards/unclaimed').then((r) => r.data),
  withdraw: (payload: PHYWithdrawPayload) =>
    api.post('/phy/withdraw-request', payload).then((r) => r.data),
  // Admin
  getSystemStats: () => api.get('/phy/system/stats').then((r) => r.data),
  calculateRewards: () => api.post('/phy/system/calculate-rewards').then((r) => r.data),
  adminGetUserStakes: (userId: string) => api.get(`/phy/admin/user/${userId}/stakes`).then((r) => r.data),
  adminGetUserRewards: (userId: string) => api.get(`/phy/admin/user/${userId}/rewards`).then((r) => r.data),
  adminGetAllUsersStakes: () => api.get('/phy/admin/users/stakes').then((r) => r.data),
  // Admin PHYC Withdrawals
  adminGetPhyPendingWithdrawals: () =>
    api.get('/phy/admin/withdrawals/pending').then((r) => r.data),
  adminGetPhyWithdrawals: (page = 1, limit = 20) =>
    api.get('/phy/admin/withdrawals', { params: { page, limit } }).then((r) => r.data),
  adminApprovePhyWithdrawal: (id: string, txHash: string) =>
    api.post(`/phy/admin/withdrawals/approve/${id}`, { txHash }).then((r) => r.data),
  adminRejectPhyWithdrawal: (id: string, rejectionReason: string) =>
    api.post(`/phy/admin/withdrawals/reject/${id}`, { rejectionReason }).then((r) => r.data),
};
