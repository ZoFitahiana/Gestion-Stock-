import { type ReactNode, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "@/stores/authStore";
import type { Role } from "@/constants/config";
import { Loading } from "./Loading";

interface Props {
  children: ReactNode;
  role?: Role; // si défini, accès uniquement à ce rôle (ADMIN voit tout)
}

export function ProtectedRoute({ children, role }: Props) {
  const navigate = useNavigate();
  const { user, token, hydrated } = useAuthStore();

  useEffect(() => {
    if (!hydrated) return;
    if (!token || !user) {
      navigate({ to: "/login" });
      return;
    }
    if (role && user.role !== role && user.role !== "ADMIN") {
      navigate({ to: user.role === "VENDEUR" ? "/vendeur/dashboard" : "/login" });
    }
  }, [hydrated, token, user, role, navigate]);

  if (!hydrated || !user) return <Loading />;
  if (role && user.role !== role && user.role !== "ADMIN") return <Loading />;
  return <>{children}</>;
}
