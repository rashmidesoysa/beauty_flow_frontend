import axios from "axios";
import { API_BASE_URL } from "./axios";

export const CUSTOMER_TOKEN_KEY = "customer_token";
export const CUSTOMER_USER_KEY = "customer_user";

/** Customer API client: uses the customer token only (never the admin token). */
const customerClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT || "30000", 10),
  headers: { Accept: "application/json" },
});

customerClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(CUSTOMER_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

customerClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(CUSTOMER_TOKEN_KEY)) {
      localStorage.removeItem(CUSTOMER_TOKEN_KEY);
      localStorage.removeItem(CUSTOMER_USER_KEY);
      window.dispatchEvent(new Event("customer-session-expired"));
    }
    return Promise.reject(error);
  },
);

export default customerClient;
