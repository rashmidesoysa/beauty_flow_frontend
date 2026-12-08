import axios from "axios";
import toast from "react-hot-toast";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/** Admin API client: sends the admin token, redirects to admin login when it expires. */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || "30000", 10),
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const onAuthPage = window.location.pathname === "/admin/login";
    if (error.response?.status === 401 && !onAuthPage && localStorage.getItem("admin_token")) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      toast.error("Your session has expired. Please log in again.");
      window.location.assign("/admin/login");
    }
    return Promise.reject(error);
  },
);

export default api;
