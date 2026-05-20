import axios from "axios";

// Standard base API router pipeline
const API = axios.create({
  baseURL: "/api/v1",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Outbound request interceptor for tokens injection
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("secure_task_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default API;
