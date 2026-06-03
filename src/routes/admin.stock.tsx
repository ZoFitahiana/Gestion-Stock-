import { createFileRoute } from "@tanstack/react-router";
import Placeholder from "@/pages/Placeholder";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/admin/stock")({
  component: () => (
    <ProtectedRoute role="ADMIN">
      <Placeholder
        title="Gestion du stock"
        description="Entrées/sorties + alertes"
      />
    </ProtectedRoute>
  ),
});
