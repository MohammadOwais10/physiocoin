import { api } from '@/lib/api';
import type { PHYBuyFromBalancePayload, PHYBuyWithUSDTPayload, PHYStakePayload, PHYWithdrawPayload } from '@/types/backend';

export const phyService = {
  getTokenInfo: () => api.get('/phy/token-info').then((r) => r.data),
  // Buy from internal wallet balance
  buyFromBalance: (payload: PHYBuyFromBalancePayload) =>
    api.post('/phy/buy-from-balance', payload).then((r) => r.data),
  // Buy with external USDT transaction
  buyWithUSDT: (payload: PHYBuyWithUSDTPayload) =>
    api.post('/phy/buy-from-usdt', payload).then((r) => r.data),
  getBalance: () => api.get('/phy/balance').then((r) => r.data),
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
};
