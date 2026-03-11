import { api } from '@/lib/api';
import type {
  LoginResponse,
  SignupResponse,
  VerifyOTPResponse,
  GetProfileResponse,
  SignupPayload,
  LoginPayload,
  OTPPayload,
} from '@/types/backend';

export const authService = {
  signup: (payload: SignupPayload) =>
    api.post<SignupResponse>('/auth/signup', payload).then((r) => r.data),

  verifyOTP: (payload: OTPPayload) =>
    api.post<VerifyOTPResponse>('/auth/verify-otp', payload).then((r) => r.data),

  resendOTP: (email: string) =>
    api.post<{ success: boolean; message: string }>('/auth/resend-otp', { email }).then((r) => r.data),

  login: (payload: LoginPayload) =>
    api.post<LoginResponse>('/auth/login', payload).then((r) => r.data),

  getMe: () =>
    api.get<GetProfileResponse>('/auth/me').then((r) => r.data),
};
