import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:7065/api", // update if your backend port differs
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
