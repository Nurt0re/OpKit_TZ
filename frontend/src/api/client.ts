// src/api/client.ts
// WHY: A single axios instance with interceptors means:
// 1. Auth header is added automatically to every request
// 2. 401 responses trigger logout in one place — no per-hook handling
// 3. Base URL is configured once

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

// WHY: Request interceptor attaches the JWT from storage.
// Using localStorage here is a deliberate trade-off: simpler than cookie-based auth,
// acceptable for a non-banking app with HTTPS + CSP headers in production.
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// WHY: Response interceptor handles global error cases.
// 401 means the token expired or is invalid — clear storage and reload.
// This is simpler than implementing a refresh token flow for this scope.
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      // Hard redirect — clears all in-memory state cleanly
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export { apiClient };
