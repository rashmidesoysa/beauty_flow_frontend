import axios from "axios";
import { API_BASE_URL } from "./axios";

const shopApi = axios.create({ baseURL: API_BASE_URL, headers: { Accept: "application/json" } });

const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

export const shopService = {
  getItems: (params = {}) => shopApi.get("/api/shop/items", { params: clean(params) }),
  getCategories: () => shopApi.get("/api/shop/categories"),
  getBrands: () => shopApi.get("/api/shop/brands"),
  getItemDetails: (id) => shopApi.get(`/api/shop/item/${id}`),
  getItemReviews: (id, page = 1) => shopApi.get(`/api/shop/item/${id}/reviews`, { params: { page } }),
  validateCart: (items) => shopApi.post("/api/shop/cart/validate", { items }),
};
