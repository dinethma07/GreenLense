import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:5000",
  withCredentials: false,
});

// Attach token + set JSON header only when not sending FormData
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("idToken");
  if (token) {
    config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
  }
  const isFormData =
    typeof FormData !== "undefined" && config.data instanceof FormData;
  if (!isFormData && config.method && config.method.toLowerCase() !== "get") {
    config.headers = { ...config.headers, "Content-Type": "application/json" };
  }
  return config;
});

export default api;
