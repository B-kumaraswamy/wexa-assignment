import { create } from "zustand";
import api from "../api/client";

type Role = "admin" | "agent" | "user";
type User = { sub: string; email: string; name: string; role: Role };

type State = {
  user: User | null;
  accessToken: string | null;
  ready: boolean;
  setToken: (t: string | null) => void;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: Role,
  ) => Promise<void>;
  fetchMe: () => Promise<void>;
  logout: () => Promise<void>;
};

function setAuthHeader(token: string | null) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

export const useAuthStore = create<State>((set, get) => ({
  user: null,
  accessToken: null,
  ready: false,

  setToken: (t) => {
    set({ accessToken: t });
    setAuthHeader(t);
    if (t) localStorage.setItem("accessToken", t);
    else localStorage.removeItem("accessToken");
  },

  // Rehydrate session on app load (call once in Layout/App)
  init: async () => {
    const saved = localStorage.getItem("accessToken");
    if (saved) {
      set({ accessToken: saved });
      setAuthHeader(saved);
    }

    // try /me; if 401 try /refresh then /me again
    try {
      await get().fetchMe();
      set({ ready: true });
      return;
    } catch {
      // ignore and try refresh
    }

    try {
      const r = await api.post("/api/v1/auth/refresh"); // cookie-based
      const token = r.data.accessToken as string;
      get().setToken(token);
      await get().fetchMe();
    } catch {
      // not logged in
      get().setToken(null);
      set({ user: null });
    } finally {
      set({ ready: true });
    }
  },

  async login(email, password) {
    const r = await api.post("/api/v1/auth/login", { email, password });
    get().setToken(r.data.accessToken);
    set({ ready: true });

    await get().fetchMe();
  },

  async register(name, email, password, role = "user") {
    const r = await api.post("/api/v1/auth/register", {
      name,
      email,
      password,
      role,
    });
    get().setToken(r.data.accessToken);
    await get().fetchMe();
    set({ ready: true });
  },

  async fetchMe() {
    const r = await api.get("/api/v1/auth/me");
    set({ user: r.data.user });
  },

  async logout() {
    try {
      await api.post("/api/v1/auth/logout");
    } catch {}
    get().setToken(null);
    set({ user: null });
  },
}));
