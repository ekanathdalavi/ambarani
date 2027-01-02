import api from "./api";

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null && v !== false)
  );

export const getProducts = async (params) => (await api.get("/products", { params: clean(params) })).data.data;
export const getProduct = async (slug) => (await api.get(`/products/${encodeURIComponent(slug)}`)).data.data.product;
export const getRelatedProducts = async (slug) =>
  (await api.get(`/products/${encodeURIComponent(slug)}/related`)).data.data.products;
export const getCategories = async () => (await api.get("/categories")).data.data.categories;
export const getCollections = async () => (await api.get("/collections")).data.data.collections;
export const subscribeNewsletter = async (email) => (await api.post("/newsletter", { email })).data.message;
export const getEvents = async () => (await api.get("/events")).data.data;

export const getPage = async (slug) => (await api.get(`/pages/${slug}`)).data.data.page;
export const getStoreInfo = async () => (await api.get("/store/info")).data.data;