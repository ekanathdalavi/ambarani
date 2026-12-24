import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true, // lets the login cookie travel with requests
});

// Turn server errors into friendly messages the pages can show
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    error.userMessage =
      data?.message ||
      (error.request
        ? "Cannot reach the server. Please check your connection."
        : "Something went wrong. Please try again.");
    error.fieldErrors = Object.fromEntries((data?.errors || []).map((e) => [e.field, e.message]));
    return Promise.reject(error);
  }
);

export default api;