import { createFileRoute } from "@tanstack/react-router";
import AdminDashboard from "@/pages/admin/Dashboard";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard Admin" }] }),
  component: () => (
    <ProtectedRoute role="ADMIN">
      <AdminDashboard />
    </ProtectedRoute>
  ),
});
