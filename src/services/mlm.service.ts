import { api } from '@/lib/api';

export const mlmService = {
  getTree: () => api.get('/mlm/tree').then((r) => r.data),
  getLevels: () => api.get('/mlm/levels').then((r) => r.data),
  getPairs: () => api.get('/mlm/pairs?forceUpdate=true').then((r) => r.data),
  getDirectReferrals: () => api.get('/mlm/direct-referrals').then((r) => r.data),
  getSponsor: () => api.get('/mlm/sponsor').then((r) => r.data),
};
