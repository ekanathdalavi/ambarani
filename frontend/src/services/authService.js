import api from "./api";

export const register = async (payload) => (await api.post("/auth/register", payload)).data.data.user;
export const login = async (payload) => (await api.post("/auth/login", payload)).data.data.user;
export const adminLogin = async (payload) => (await api.post("/auth/admin/login", payload)).data.data.user;
export const logout = () => api.post("/auth/logout");
export const getMe = async () => (await api.get("/auth/me")).data.data.user;
export const forgotPassword = async (email) =>
  (await api.post("/auth/forgot-password", { email })).data.message;
export const resetPassword = async (token, password) =>
  (await api.post(`/auth/reset-password/${token}`, { password })).data.message;
export const changePassword = async (payload) =>
  (await api.post("/auth/change-password", payload)).data.message;