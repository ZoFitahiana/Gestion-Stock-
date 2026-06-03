import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CONFIG } from "@/constants/config";
import type { User } from "@/models";
import { ApiService, setUnauthorizedHandler } from "@/services/ApiService";
import { ENDPOINTS } from "@/constants/config";

interface AuthState {
  user: User | null;
  token: string | null;
  hydrated: boolean;
  isAuthenticated: () => boolean;
  isAdmin: () => boolean;
  setSession: (user: User, token: string) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      hydrated: false,
      isAuthenticated: () => !!get().token && !!get().user,
      isAdmin: () => get().user?.role === "ADMIN",
      setSession: (user, token) => {
        if (typeof window !== "undefined") {
          localStorage.setItem(CONFIG.TOKEN_STORAGE_KEY, token);
        }
        set({ user, token });
      },
      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem(CONFIG.TOKEN_STORAGE_KEY);
        }
        set({ user: null, token: null });
      },
      hydrate: async () => {
        const tok =
          typeof window !== "undefined"
            ? localStorage.getItem(CONFIG.TOKEN_STORAGE_KEY)
            : null;
        if (!tok) {
          set({ hydrated: true });
          return;
        }
        set({ token: tok });
        try {
          const me = await ApiService.get<User | { user: User }>(ENDPOINTS.AUTH.ME);
          const user = (me as { user?: User }).user ?? (me as User);
          set({ user, hydrated: true });
        } catch {
          if (typeof window !== "undefined") {
            localStorage.removeItem(CONFIG.TOKEN_STORAGE_KEY);
          }
          set({ user: null, token: null, hydrated: true });
        }
      },
    }),
    {
      name: "gs-auth",
      partialize: (s) => ({ user: s.user, token: s.token }),
    },
  ),
);

// Branche le handler 401 du service HTTP sur le store
setUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    window.location.href = "/login";
  }
});
