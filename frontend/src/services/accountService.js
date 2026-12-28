import api from "./api";

export const updateProfile = async (payload) => (await api.patch("/users/me", payload)).data.data.user;
export const listAddresses = async () => (await api.get("/users/addresses")).data.data.addresses;
export const createAddress = async (payload) => (await api.post("/users/addresses", payload)).data.data.address;
export const updateAddress = async (id, payload) =>
  (await api.put(`/users/addresses/${id}`, payload)).data.data.address;
export const setDefaultAddress = (id) => api.post(`/users/addresses/${id}/default`);
export const deleteAddress = (id) => api.delete(`/users/addresses/${id}`);