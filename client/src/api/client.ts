import axios from "axios";
import { useAuthStore } from "../store/auth";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // send refresh cookie
});

api.interceptors.request.use((cfg) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    cfg.headers = cfg.headers ?? {};
    cfg.headers.Authorization = `Bearer ${token}`;
  }
  return cfg;
});

let refreshing = false;
let queued: Array<(t: string | null) => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    // only try refresh once
    if (error.response?.status === 401 && !original.__isRetry) {
      if (refreshing) {
        // queue until current refresh finishes
        return new Promise((resolve, reject) => {
          queued.push((newToken) => {
            if (newToken) {
              original.headers = original.headers ?? {};
              original.headers.Authorization = `Bearer ${newToken}`;
              original.__isRetry = true;
              resolve(api(original));
            } else reject(error);
          });
        });
      }
      refreshing = true;
      try {
        const r = await api.post("/api/v1/auth/refresh");
        const newToken = r.data?.accessToken as string;
        useAuthStore.getState().setToken(newToken);
        queued.forEach((fn) => fn(newToken));
        queued = [];
        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${newToken}`;
        original.__isRetry = true;
        return api(original);
      } catch (e) {
        queued.forEach((fn) => fn(null));
        queued = [];
        useAuthStore.getState().logout();
        return Promise.reject(e);
      } finally {
        refreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export default api;
