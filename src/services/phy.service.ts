import { api } from '@/lib/api';
import type { PHYBuyPayload, PHYStakePayload, PHYWithdrawPayload } from '@/types/backend';

export const phyService = {
  getTokenInfo: () => api.get('/phy/token-info').then((r) => r.data),
  buy: (payload: PHYBuyPayload) => api.post('/phy/buy', payload).then((r) => r.data),
  getBalance: () => api.get('/phy/balance').then((r) => r.data),
  getPortfolio: () => api.get('/phy/portfolio').then((r) => r.data),
  stake: (payload: PHYStakePayload) => api.post('/phy/stake', payload).then((r) => r.data),
  getStakes: () => api.get('/phy/stakes').then((r) => r.data),
  restake: (stakeId: string) => api.post('/phy/restake', { stakeId }).then((r) => r.data),
  unlock: (stakeId: string) => api.post('/phy/unlock', { stakeId }).then((r) => r.data),
  toggleAutoRestake: (stakeId: string, enabled: boolean) =>
    api.post('/phy/auto-restake', { stakeId, enabled }).then((r) => r.data),
  getRewards: () => api.get('/phy/rewards').then((r) => r.data),
  getUnclaimedRewards: () => api.get('/phy/rewards/unclaimed').then((r) => r.data),
  withdraw: (payload: PHYWithdrawPayload) =>
    api.post('/phy/withdraw', payload).then((r) => r.data),
  // Admin
  getSystemStats: () => api.get('/phy/system/stats').then((r) => r.data),
  calculateRewards: () => api.post('/phy/system/calculate-rewards').then((r) => r.data),
};
