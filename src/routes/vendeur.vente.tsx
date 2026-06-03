import { createFileRoute } from "@tanstack/react-router";
import VenteVendeur from "@/pages/vendeur/Vente";
import { ProtectedRoute } from "@/components/common/ProtectedRoute";

export const Route = createFileRoute("/vendeur/vente")({
  head: () => ({ meta: [{ title: "Nouvelle vente" }] }),
  component: () => (
    <ProtectedRoute role="VENDEUR">
      <VenteVendeur />
    </ProtectedRoute>
  ),
});
