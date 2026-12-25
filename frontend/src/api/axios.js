import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach or remove the authentication token.
export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// Handle expired or invalid authentication sessions.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("pulseboard_token");
      setAuthToken(null);
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  }
);

// Authentication endpoints.
export const authEndpoints = {
  signup: (payload) => api.post("/auth/signup", payload),
  login: (payload) => api.post("/auth/login", payload),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
};

// Application endpoints.
export const endpoints = {
  health: () => api.get("/health"),
  predict: (payload) => api.post("/predict", payload),

  upload: (formData) =>
    api.post("/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  dashboard: () => api.get("/dashboard"),

  // Existing Admin business recommendations.
  recommendations: () => api.get("/recommendations"),

  // Product catalogue for authenticated users.
  products: (params = {}) => api.get("/products", { params }),

  // Sentiment-based product recommendations.
  productRecommendations: (params = {}) =>
    api.get("/products/recommendations", { params }),
};

export default api;