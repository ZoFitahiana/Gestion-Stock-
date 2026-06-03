import { createFileRoute } from "@tanstack/react-router";
import AdminProducts from "@/pages/admin/Products";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/admin/products")({
  head: () => ({ meta: [{ title: "Produits — Admin" }] }),
  component: () => (
    <ProtectedRoute role="ADMIN">
      <AdminProducts />
    </ProtectedRoute>
  ),
});
