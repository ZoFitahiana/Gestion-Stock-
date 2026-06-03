import { createFileRoute } from "@tanstack/react-router";
import Placeholder from "@/pages/Placeholder";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/admin/categories")({
  component: () => (
    <ProtectedRoute role="ADMIN">
      <Placeholder title="Catégories" description="CRUD catégories" />
    </ProtectedRoute>
  ),
});
