import axios from "axios";

const configuredBaseURL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const normalizedBaseURL = configuredBaseURL.replace(/\/+$/, "");
const apiBaseURL = /\/api$/i.test(normalizedBaseURL)
  ? normalizedBaseURL
  : `${normalizedBaseURL}/api`;
// Vite proxies local API calls so the browser does not need backend CORS headers in development.
const baseURL =
  import.meta.env.DEV && configuredBaseURL === "http://localhost:5000/api"
    ? "/api"
    : apiBaseURL;

const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// Read the token for each request so login and logout take effect immediately.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
