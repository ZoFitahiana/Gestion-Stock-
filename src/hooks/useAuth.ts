import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import { ApiService } from "@/services/ApiService";
import { ENDPOINTS } from "@/constants/config";
import type { AuthResponse, User } from "@/models";

export function useAuth() {
  const qc = useQueryClient();
  const setSession = useAuthStore((s) => s.setSession);
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  const login = useMutation({
    mutationFn: (payload: { username: string; password: string }) =>
      ApiService.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, payload),
    onSuccess: (data) => {
      setSession(data.user, data.token);
      qc.invalidateQueries();
    },
  });

  const register = useMutation({
    mutationFn: (payload: { username: string; password: string }) =>
      ApiService.post<AuthResponse>(ENDPOINTS.AUTH.REGISTER, {
        ...payload,
        role: "VENDEUR",
      }),
    onSuccess: (data) => {
      if (data?.token && data?.user) setSession(data.user, data.token);
    },
  });

  return {
    user,
    login,
    register,
    logout: () => {
      logout();
      qc.clear();
    },
    me: () => ApiService.get<User>(ENDPOINTS.AUTH.ME),
  };
}
