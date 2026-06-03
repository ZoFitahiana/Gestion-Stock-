import { createFileRoute } from "@tanstack/react-router";
import VendeurDashboard from "@/pages/vendeur/Dashboard";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/vendeur/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard Vendeur" }] }),
  component: () => (
    <ProtectedRoute role="VENDEUR">
      <VendeurDashboard />
    </ProtectedRoute>
  ),
});
