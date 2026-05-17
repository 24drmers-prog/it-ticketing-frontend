import axios from "axios";

let cachedToken = null;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001",
  withCredentials: false,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  if (!cachedToken) {
    cachedToken = localStorage.getItem("token");
  }
  if (cachedToken) {
    config.headers.Authorization = `Bearer ${cachedToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      cachedToken = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const clearTokenCache = () => { cachedToken = null; };
export default api;