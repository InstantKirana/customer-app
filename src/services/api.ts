// ============================================================
// Axios API Service — with JWT interceptors + auto-refresh
// ============================================================
import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { Config } from '../constants/config';
import { Storage, StorageKeys } from './storage';

const api: AxiosInstance = axios.create({
  baseURL: Config.API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// ---- Request interceptor: attach JWT ----
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = Storage.getString(StorageKeys.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ---- Response interceptor: handle 401 + refresh ----
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers) {
            (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = Storage.getString(StorageKeys.REFRESH_TOKEN);
        const res = await axios.post(`${Config.API_BASE_URL}/auth/refresh`, { refreshToken });
        const { accessToken } = res.data;
        Storage.setString(StorageKeys.AUTH_TOKEN, accessToken);
        processQueue(null, accessToken);
        if (originalRequest.headers) {
          (originalRequest.headers as Record<string, string>).Authorization = `Bearer ${accessToken}`;
        }
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        Storage.clearAll();
        // Navigation will handle redirect to Login via authStore
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    // Normalize error message
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  },
);

// ---- Typed API helpers ----
export const API = {
  // Auth
  sendOtp: (phone: string) => api.post('/auth/send-otp', { phone }),
  verifyOtp: (phone: string, otp: string) => api.post('/auth/verify-otp', { phone, otp }),
  refreshToken: (refreshToken: string) => api.post('/auth/refresh', { refreshToken }),
  updateProfile: (data: { name: string }) => api.patch('/users/profile', data),

  // Stores
  getNearbyStores: (lat: number, lng: number, page = 1) =>
    api.get('/stores/nearby', { params: { lat, lng, page } }),
  getStoreDetail: (storeId: string) => api.get(`/stores/${storeId}`),
  searchStores: (query: string, lat: number, lng: number) =>
    api.get('/stores/search', { params: { query, lat, lng } }),

  // Products
  getProducts: (storeId: string, categoryId?: string, page = 1) =>
    api.get(`/stores/${storeId}/products`, { params: { categoryId, page } }),
  getProductDetail: (productId: string) => api.get(`/products/${productId}`),
  searchProducts: (query: string, lat: number, lng: number) =>
    api.get('/products/search', { params: { query, lat, lng } }),

  // Orders
  createOrder: (data: object) => api.post('/orders', data),
  getOrders: (page = 1) => api.get('/orders/my', { params: { page } }),
  getOrderDetail: (orderId: string) => api.get(`/orders/${orderId}`),
  reorder: (orderId: string) => api.post(`/orders/${orderId}/reorder`),

  // Payments
  createPaymentOrder: (orderId: string) => api.post(`/payments/create`, { orderId }),
  verifyPayment: (data: object) => api.post('/payments/verify', data),

  // User
  getProfile: () => api.get('/users/profile'),
  getSavedAddresses: () => api.get('/users/addresses'),
  addAddress: (data: object) => api.post('/users/addresses', data),
  deleteAddress: (id: string) => api.delete(`/users/addresses/${id}`),

  // Support
  createSupportTicket: (data: object) => api.post('/support/tickets', data),
};

export default api;
