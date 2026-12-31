import api from "./api";

export const createOrder = async (payload) => (await api.post("/orders", payload)).data.data;
export const verifyPayment = async (orderId, payload) => (await api.post(`/orders/${orderId}/verify`, payload)).data.data;
export const fetchOrder = async (orderId) => (await api.get(`/orders/${orderId}`)).data.data.order;
export const listOrders = async (page = 1) => (await api.get("/orders", { params: { page, limit: 10 } })).data.data;
export const cancelOrder = async (orderId, reason) =>
  (await api.post(`/orders/${orderId}/cancel`, { reason })).data;