import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

let getToken = () => null;
let onUnauthorized = () => {};

export const setApiAuthHandlers = ({ tokenGetter, unauthorizedHandler }) => {
  getToken = tokenGetter;
  onUnauthorized = unauthorizedHandler;
};

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

axiosInstance.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    const isRetryableGet = originalRequest.method === "get" && !originalRequest.__retryCount;
    const networkOrServerError = !error.response || error.response.status >= 500;

    if (isRetryableGet && networkOrServerError) {
      originalRequest.__retryCount = 1;
      return axiosInstance(originalRequest);
    }

    if (error.response?.status === 401 && !String(originalRequest.url || "").includes("/auth/login")) {
      onUnauthorized();
    }

    return Promise.reject(error);
  }
);
