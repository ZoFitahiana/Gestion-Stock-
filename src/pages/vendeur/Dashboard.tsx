import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { ShoppingCart, Package, AlertTriangle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useProducts } from "@/hooks/useProducts";
import { useAuthStore } from "@/stores/authStore";
import { Loading } from "@/components/common/Loading";
import { AlertBadge } from "@/components/common/AlertBadge";
import { CONFIG } from "@/constants/config";

export default function VendeurDashboard() {
  const products = useProducts();
  const user = useAuthStore((s) => s.user);

  const critical =
    products.data?.filter(
      (p) => p.quantite <= Math.max(p.stockMin, CONFIG.STOCK_ALERT_THRESHOLD),
    ) ?? [];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Bonjour, {user?.username} 👋</h1>
            <p className="text-sm text-muted-foreground">
              Prêt pour de nouvelles ventes ?
            </p>
          </div>
          <Button asChild size="lg">
            <Link to="/vendeur/vente">
              <ShoppingCart className="h-5 w-5" />
              Démarrer une vente
            </Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-muted-foreground">
                  Produits disponibles
                </p>
                <p className="mt-1 text-2xl font-bold">
                  {products.data?.filter((p) => p.actif && p.quantite > 0).length ??
                    "—"}
                </p>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase text-muted-foreground">
                  Stock critique
                </p>
                <p className="mt-1 text-2xl font-bold text-warning">
                  {critical.length}
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-warning" />
            </div>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium uppercase text-muted-foreground">
              Mes ventes
            </p>
            <p className="mt-1 text-2xl font-bold">—</p>
            <p className="mt-1 text-xs text-muted-foreground">
              (statistiques au prochain lot)
            </p>
          </Card>
        </div>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Produits à surveiller</h2>
          {products.isLoading ? (
            <Loading />
          ) : critical.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tous les stocks sont au-dessus du seuil. 👍
            </p>
          ) : (
            <ul className="divide-y">
              {critical.slice(0, 8).map((p) => (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <span className="font-medium">{p.libelle}</span>
                  <AlertBadge quantity={p.quantite} stockMin={p.stockMin} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </Layout>
  );
}
