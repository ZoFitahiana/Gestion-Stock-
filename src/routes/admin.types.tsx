import { createFileRoute } from "@tanstack/react-router";
import Placeholder from "@/pages/Placeholder";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/admin/types")({
  component: () => (
    <ProtectedRoute role="ADMIN">
      <Placeholder title="Types" description="CRUD types (sous-catégories)" />
    </ProtectedRoute>
  ),
});
