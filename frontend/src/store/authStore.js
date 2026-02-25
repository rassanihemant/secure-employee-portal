import { create } from "zustand";
import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginRequest = err.config?.url?.includes("/auth/login");

    // Only redirect to login if it's a 401 on a protected route,
    // NOT on the login endpoint itself (wrong credentials)
    if (err.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    return Promise.reject(err);
  },
);

export { api };

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem("token"),
  loading: true,
  company: null,

  login: async (username, password) => {
    const { data } = await api.post("/auth/login", { username, password });
    localStorage.setItem("token", data.token);
    set({ user: data.user, token: data.token, company: data.user.company });
    return data;
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null, company: null });
  },

  fetchMe: async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        set({ loading: false });
        return;
      }
      const { data } = await api.get("/auth/me");
      set({ user: data.user, company: data.user.company, loading: false });
    } catch {
      localStorage.removeItem("token");
      set({ user: null, token: null, loading: false });
    }
  },
}));
