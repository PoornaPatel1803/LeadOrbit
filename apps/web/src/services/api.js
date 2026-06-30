import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("leadorbit_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function setSession(session) {
  localStorage.setItem("leadorbit_access_token", session.accessToken);
  localStorage.setItem("leadorbit_refresh_token", session.refreshToken);
  localStorage.setItem("leadorbit_user", JSON.stringify(session.user));
}

export function clearSession() {
  localStorage.removeItem("leadorbit_access_token");
  localStorage.removeItem("leadorbit_refresh_token");
  localStorage.removeItem("leadorbit_user");
}

export function getStoredUser() {
  const raw = localStorage.getItem("leadorbit_user");
  return raw ? JSON.parse(raw) : null;
}
