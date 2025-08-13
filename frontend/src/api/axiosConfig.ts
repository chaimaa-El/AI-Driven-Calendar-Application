// frontend/src/api/axiosConfig.ts

import axios from 'axios';
import { API_BASE_URL } from '../config'; // Using API_BASE_URL from config.ts for consistency

const axiosInstance = axios.create({
  baseURL: API_BASE_URL, // Use the imported base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the JWT token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // *** CRITICAL FIX: Change 'jwtToken' to 'token' ***
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;
