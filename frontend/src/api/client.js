import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});
// Attach the access token to protected requests.

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach access tokens only to protected API requests.
api.interceptors.request.use(
  (config) => {
    const isAuthRequest =
      config.url?.includes("/auth/token/") ||
      config.url?.includes("/auth/register/");

    if (!isAuthRequest) {
      const token = localStorage.getItem("access");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);
export default api;
