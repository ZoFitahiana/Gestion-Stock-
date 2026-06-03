import { createFileRoute } from "@tanstack/react-router";
import RegisterPage from "@/pages/Register";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Créer un compte — Gestion Stock" }] }),
  component: RegisterPage,
});
