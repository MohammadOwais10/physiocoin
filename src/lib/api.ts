/**
 * Axios instance configured for the Physio Backend REST API.
 * Base URL is read from NEXT_PUBLIC_API_URL environment variable.
 * JWT token is automatically attached from localStorage on every request.
 * On 401, the token is cleared and user is redirected to login.
 */
import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('phy_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('phy_token');
      localStorage.removeItem('phy_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/** Extract a human-readable error message from an axios error. */
export function getApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || 'Something went wrong';
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong';
}
