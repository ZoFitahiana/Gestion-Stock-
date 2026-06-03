import { createFileRoute } from "@tanstack/react-router";
import Placeholder from "@/pages/Placeholder";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/vendeur/history")({
  component: () => (
    <ProtectedRoute role="VENDEUR">
      <Placeholder
        title="Mon historique"
        description="Vos ventes avec filtre par produit"
      />
    </ProtectedRoute>
  ),
});
