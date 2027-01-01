import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

export const authEndpoints = {
  login: (payload) => api.post("/auth/login", payload),
  signup: (payload) => api.post("/auth/signup", payload),
  me: () => api.get("/auth/me"),
  logout: () => api.post("/auth/logout"),
};

export const endpoints = {
  health: () => api.get("/health"),
  datasetStatus: () => api.get("/dataset/status"),
  predict: (payload) => api.post("/predict", payload),
  upload: (formData) =>
    api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  dashboard: (params = {}) => api.get("/dashboard", { params }),
  recommendations: () => api.get("/recommendations"),
  aspectInsights: () => api.get("/insights/aspects"),
  businessOverview: () => api.get("/insights/overview"),
  modelEvaluation: () => api.get("/model/evaluation"),
  products: (params = {}) => api.get("/products", { params }),
  productDuplicateCandidates: () => api.get("/products/duplicate-candidates"),
  productRecommendations: (params = {}) =>
    api.get("/products/recommendations", { params }),
};

export default api;
