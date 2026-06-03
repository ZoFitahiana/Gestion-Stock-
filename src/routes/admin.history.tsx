import { createFileRoute } from "@tanstack/react-router";
import Placeholder from "@/pages/Placeholder";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/admin/history")({
  component: () => (
    <ProtectedRoute role="ADMIN">
      <Placeholder
        title="Historique des ventes"
        description="Vue globale avec filtres"
      />
    </ProtectedRoute>
  ),
});
