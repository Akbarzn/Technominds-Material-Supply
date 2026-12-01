import axios from "axios";

import { useAuthStore } from "@/store/authStore";

const apiClient = axios.create({
  // Lokal (npm run serve): isi VUE_APP_API_URL di .env.development.
  // Production: set VUE_APP_API_URL ke URL backend yang di-deploy.
  baseURL: process.env.VUE_APP_API_URL || "http://localhost:3000/api",

  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();

    const token = authStore.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;
