import axios from "axios";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${SERVER_URL}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("chat_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const SOCKET_URL = SERVER_URL;
export default api;
