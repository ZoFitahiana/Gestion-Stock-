import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Package, Users, Warehouse, TrendingUp } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { useUsers } from "@/hooks/useUsers";
import { Loading } from "@/components/common/Loading";
import { CONFIG } from "@/constants/config";

export default function AdminDashboard() {
  const products = useProducts();
  const users = useUsers();

  const stats = [
    {
      label: "Produits",
      value: products.data?.length ?? "—",
      icon: Package,
      color: "text-primary bg-primary/10",
    },
    {
      label: "Utilisateurs",
      value: users.data?.length ?? "—",
      icon: Users,
      color: "text-accent bg-accent/10",
    },
    {
      label: "Stock critique",
      value:
        products.data?.filter(
          (p) => p.quantite <= Math.max(p.stockMin, CONFIG.STOCK_ALERT_THRESHOLD),
        ).length ?? "—",
      icon: Warehouse,
      color: "text-warning bg-warning/10",
    },
    {
      label: "Stock total",
      value:
        products.data?.reduce((sum, p) => sum + p.quantite, 0) ?? "—",
      icon: TrendingUp,
      color: "text-primary bg-primary/10",
    },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Tableau de bord</h1>
          <p className="text-sm text-muted-foreground">
            Vue d'ensemble de votre activité
          </p>
        </div>
        {products.isLoading || users.isLoading ? (
          <Loading />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <Card key={s.label} className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {s.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold">{s.value}</p>
                  </div>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${s.color}`}>
                    <s.icon className="h-5 w-5" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
        <Card className="p-6">
          <h2 className="font-semibold">Statistiques avancées</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Top ventes, classement vendeurs et graphiques arriveront dans le prochain lot
            (Recharts).
          </p>
        </Card>
      </div>
    </Layout>
  );
}
