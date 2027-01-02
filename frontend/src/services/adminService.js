import api from "./api";

const data = (res) => res.data.data;
// Empty filters are not sent, because the server rejects an empty "category=" for example
const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null && v !== false)
  );

// ---- Products ----
export const listProducts = async (params) => data(await api.get("/admin/products", { params: clean(params) }));
export const getProduct = async (id) => data(await api.get(`/admin/products/${id}`)).product;
export const createProduct = async (payload) => data(await api.post("/admin/products", payload)).product;
export const updateProduct = async (id, payload) => data(await api.put(`/admin/products/${id}`, payload)).product;
export const removeProduct = (id) => api.delete(`/admin/products/${id}`);
export const restoreProduct = (id) => api.post(`/admin/products/${id}/restore`);

// ---- Categories and collections (same shape, so one builder) ----
const catalog = (path, listKey, itemKey) => ({
  list: async () => data(await api.get(`/admin/${path}`))[listKey],
  create: async (payload) => data(await api.post(`/admin/${path}`, payload))[itemKey],
  update: async (id, payload) => data(await api.put(`/admin/${path}/${id}`, payload))[itemKey],
  remove: (id) => api.delete(`/admin/${path}/${id}`),
});

export const categoriesApi = catalog("categories", "categories", "category");
export const collectionsApi = {
  ...catalog("collections", "collections", "collection"),
  setProducts: (id, productIds) => api.put(`/admin/collections/${id}/products`, { productIds }),
};

export const listCategories = categoriesApi.list;
export const listCollections = collectionsApi.list;

// ---- Events ----
export const listEvents = async () => data(await api.get("/admin/events"));
export const createEvent = async (payload) => data(await api.post("/admin/events", payload)).event;
export const updateEvent = async (id, payload) => data(await api.put(`/admin/events/${id}`, payload)).event;
export const removeEvent = (id) => api.delete(`/admin/events/${id}`);


// ---- Orders ----
export const getOrderSummary = async () => data(await api.get("/admin/orders/summary")).summary;
export const listOrders = async (params) => data(await api.get("/admin/orders", { params: clean(params) }));
export const getOrder = async (id) => data(await api.get(`/admin/orders/${id}`)).order;
export const updateOrderStatus = async (id, payload) => data(await api.patch(`/admin/orders/${id}/status`, payload)).order;
export const updateOrderShipment = async (id, payload) => data(await api.put(`/admin/orders/${id}/shipment`, payload)).order;
export const cancelOrderAdmin = async (id, reason) => (await api.post(`/admin/orders/${id}/cancel`, { reason })).data;
export const refundOrderAdmin = async (id, reason) => (await api.post(`/admin/orders/${id}/refund`, { reason })).data;
export const resolveOrder = async (id) => data(await api.post(`/admin/orders/${id}/resolve`)).order;

// ---- Analytics ----
export const getOverview = async () => data(await api.get("/admin/analytics/overview"));
export const getSalesReport = async (params) => data(await api.get("/admin/analytics/sales", { params: clean(params) }));

// ---- Customers ----
export const listCustomers = async (params) => data(await api.get("/admin/customers", { params: clean(params) }));
export const getCustomer = async (id) => data(await api.get(`/admin/customers/${id}`));
export const setCustomerActive = async (id, isActive) => data(await api.patch(`/admin/customers/${id}`, { isActive })).customer;

// ---- Coupons ----
export const listCoupons = async () => data(await api.get("/admin/coupons")).coupons;
export const createCoupon = async (payload) => data(await api.post("/admin/coupons", payload)).coupon;
export const updateCoupon = async (id, payload) => data(await api.put(`/admin/coupons/${id}`, payload)).coupon;
export const removeCoupon = (id) => api.delete(`/admin/coupons/${id}`);

// ---- Settings and launch checklist ----
export const getSettings = async () => data(await api.get("/admin/settings")).settings;
export const saveSettings = async (payload) => data(await api.put("/admin/settings", payload)).settings;
export const getLaunchChecklist = async () => data(await api.get("/admin/launch-checklist")).items;

// ---- Content pages ----
export const listPages = async () => data(await api.get("/admin/pages")).pages;
export const getPage = async (slug) => data(await api.get(`/admin/pages/${slug}`)).page;
export const savePage = async (slug, payload) => data(await api.put(`/admin/pages/${slug}`, payload)).page;

// ---- Admin profile ----
export const changeAdminEmail = async (payload) => data(await api.post("/admin/profile/email", payload)).user;
export const changeAdminPassword = async (payload) => (await api.post("/admin/profile/password", payload)).data.message;