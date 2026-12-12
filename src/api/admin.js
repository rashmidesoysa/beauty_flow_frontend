import api from "./axios";

const blob = { responseType: "blob" };

export const dashboardApi = {
  get: () => api.get("/api/admin/dashboard"),
};

export const notificationApi = {
  list: () => api.get("/api/admin/notifications"),
  markRead: (id) => api.post(`/api/admin/notifications/${id}/read`),
  markAllRead: () => api.post("/api/admin/notifications/read-all"),
};

export const inventoryApi = {
  list: (params) => api.get("/api/admin/inventory", { params }),
  batches: (itemId) => api.get(`/api/admin/inventory/${itemId}/batches`),
  movements: (params) => api.get("/api/admin/inventory/movements", { params }),
  alerts: (params) => api.get("/api/admin/inventory/alerts", { params }),
  resolveAlert: (id) => api.post(`/api/admin/inventory/alerts/${id}/resolve`),
  adjust: (data) => api.post("/api/admin/inventory/adjust", data),
  runChecks: () => api.post("/api/admin/inventory/run-checks"),
  reconcile: (fix = false) => api.post("/api/admin/inventory/reconcile", { fix }),
};

export const grnApi = {
  list: (params) => api.get("/api/admin/grns", { params }),
  get: (id) => api.get(`/api/admin/grn/${id}`),
  create: (data) => api.post("/api/admin/grn/create", data),
};

export const orderAdminApi = {
  list: (params) => api.get("/api/admin/orders", { params }),
  get: (id) => api.get(`/api/admin/order/${id}`),
  updateStatus: (id, data) => api.post(`/api/admin/order/${id}/status`, data),
};

export const customerAdminApi = {
  list: (params) => api.get("/api/admin/customers", { params }),
  get: (id) => api.get(`/api/admin/customer/${id}`),
  toggleStatus: (id) => api.post(`/api/admin/customer/${id}/toggle-status`),
};

export const reviewAdminApi = {
  list: (params) => api.get("/api/admin/reviews", { params }),
  toggle: (id) => api.post(`/api/admin/review/${id}/toggle`),
  remove: (id) => api.delete(`/api/admin/review/${id}`),
  wishlists: () => api.get("/api/admin/wishlists"),
};

export const reportApi = {
  sales: (params) => api.get("/api/admin/reports/sales", { params }),
  salesExport: (params) => api.get("/api/admin/reports/sales/export", { params, ...blob }),
  stock: () => api.get("/api/admin/reports/stock"),
  stockExport: () => api.get("/api/admin/reports/stock/export", blob),
  suppliers: (params) => api.get("/api/admin/reports/suppliers", { params }),
  suppliersExport: (params) => api.get("/api/admin/reports/suppliers/export", { params, ...blob }),
};

export const adminUserApi = {
  list: () => api.get("/api/admin/users"),
  create: (data) => api.post("/api/admin/register", data),
};
