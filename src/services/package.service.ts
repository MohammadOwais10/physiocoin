import { api } from '@/lib/api';
import type {
  GetPackagesResponse,
  GetMyPackageResponse,
  PackagePurchasePayload,
} from '@/types/backend';

export const packageService = {
  getAll: () =>
    api.get<GetPackagesResponse>('/packages').then((r) => r.data),

  getMyPackage: () =>
    api.get<GetMyPackageResponse>('/packages/my-package').then((r) => r.data),

  buy: (payload: PackagePurchasePayload) =>
    api.post<{ success: boolean; message: string; data: unknown }>('/packages/buy', payload).then((r) => r.data),

  upgrade: (payload: PackagePurchasePayload) =>
    api.post<{ success: boolean; message: string; data: unknown }>('/packages/upgrade', payload).then((r) => r.data),
};
