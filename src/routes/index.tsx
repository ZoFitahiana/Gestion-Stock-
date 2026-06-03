import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { Loading } from "@/components/common/Loading";

function Index() {
  const navigate = useNavigate();
  const { user, hydrated } = useAuthStore();
  useEffect(() => {
    if (!hydrated) return;
    if (!user) navigate({ to: "/login" });
    else
      navigate({
        to: user.role === "ADMIN" ? "/admin/dashboard" : "/vendeur/dashboard",
      });
  }, [hydrated, user, navigate]);
  return <Loading label="Redirection..." />;
}

export const Route = createFileRoute("/")({
  component: Index,
});
