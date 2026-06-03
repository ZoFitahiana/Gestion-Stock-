import { createFileRoute } from "@tanstack/react-router";
import Placeholder from "@/pages/Placeholder";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/admin/users")({
  component: () => (
    <ProtectedRoute role="ADMIN">
      <Placeholder
        title="Utilisateurs"
        description="CRUD utilisateurs (admin uniquement)"
      />
    </ProtectedRoute>
  ),
});
