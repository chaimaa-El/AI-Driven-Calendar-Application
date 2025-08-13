// frontend/src/api/authApi.ts

import axios from 'axios'; // Keep axios for isAxiosError type guard
import axiosInstance from './axiosConfig'; // Import the configured axios instance
import type { AuthResponse, User } from '../types';

const AUTH_URL_PREFIX = '/auth'; // Relative to baseURL in axiosConfig

export const authApi = {
  login: async (credentials: Pick<User, 'username' | 'password'>): Promise<AuthResponse> => {
    try {
      const response = await axiosInstance.post<AuthResponse>(`${AUTH_URL_PREFIX}/login`, credentials);
      // The interceptor in axiosConfig will already add the token to subsequent requests.
      // But we still need to explicitly store it here for AuthContext.
      localStorage.setItem('token', response.data.token); // *** CRITICAL: Use 'token' key ***
      return response.data;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  },

  register: async (userData: Pick<User, 'username' | 'password' | 'email'>): Promise<string> => {
    try {
      const response = await axiosInstance.post(`${AUTH_URL_PREFIX}/register`, userData);
      return response.data;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  },

  changePassword: async (passwords: { oldPassword: string; newPassword: string }): Promise<string> => {
    try {
      // axiosInstance already has the token interceptor, so no need to manually add header here
      const response = await axiosInstance.put(`${AUTH_URL_PREFIX}/change-password`, passwords);
      return response.data;
    } catch (error) {
      console.error('Change password failed:', error);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token'); // *** CRITICAL: Use 'token' key ***
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token'); // *** CRITICAL: Use 'token' key ***
  },
};
