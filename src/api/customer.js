import customerClient from "./customerClient";

export const customerApi = {
  register: (data) => customerClient.post("/api/customer/register", data),
  login: (credentials) => customerClient.post("/api/customer/login", credentials),
  getProfile: () => customerClient.get("/api/customer/profile"),
  updateProfile: (data) => customerClient.put("/api/customer/profile", data),
  changePassword: (data) => customerClient.post("/api/customer/change-password", data),
  resendVerification: () => customerClient.post("/api/customer/email/resend"),
  logout: () => customerClient.post("/api/customer/logout"),

  // Orders
  getOrders: (page = 1) => customerClient.get("/api/customer/orders", { params: { page } }),
  getOrder: (orderNumber) => customerClient.get(`/api/customer/orders/${encodeURIComponent(orderNumber)}`),
  placeOrder: (payload) => customerClient.post("/api/customer/orders", payload),
  cancelOrder: (orderNumber, reason) =>
    customerClient.post(`/api/customer/orders/${encodeURIComponent(orderNumber)}/cancel`, { reason }),

  // Wishlist
  getWishlist: () => customerClient.get("/api/customer/wishlist"),
  addToWishlist: (itemId) => customerClient.post("/api/customer/wishlist", { item_id: itemId }),
  removeFromWishlist: (itemId) => customerClient.delete(`/api/customer/wishlist/${itemId}`),

  // Reviews
  reviewEligibility: (itemId) => customerClient.get(`/api/customer/items/${itemId}/review-eligibility`),
  submitReview: (itemId, data) => customerClient.post(`/api/customer/items/${itemId}/reviews`, data),
};
