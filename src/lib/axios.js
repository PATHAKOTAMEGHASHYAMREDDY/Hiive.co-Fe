import axios from "axios";

export const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001";

export const axiosInstance = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URL || "http://localhost:5001"}/api`,
  withCredentials: true,
});

// Request/Response interceptors for error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only log actual errors, not debug info
    if (error.response?.status >= 500) {
      console.error("Server error:", error.response?.data?.message || error.message);
    }
    return Promise.reject(error);
  }
);
