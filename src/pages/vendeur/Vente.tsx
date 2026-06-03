import { useMemo, useState } from "react";
import {
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Loader2,
  ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProducts } from "@/hooks/useProducts";
import { useSaleMutation } from "@/hooks/useStock";
import { useCartStore } from "@/stores/cartStore";
import { Loading } from "@/components/common/Loading";
import { AlertBadge } from "@/components/common/AlertBadge";
import { formatPrice } from "@/utils/formatters";
import { cn } from "@/lib/utils";

export default function VenteVendeur() {
  const products = useProducts();
  const sale = useSaleMutation();
  const cart = useCartStore();
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () =>
      (products.data ?? []).filter(
        (p) =>
          p.actif &&
          p.libelle.toLowerCase().includes(search.toLowerCase()),
      ),
    [products.data, search],
  );

  const validate = () => {
    if (cart.items.length === 0) {
      toast.error("Le panier est vide");
      return;
    }
    sale.mutate(cart.items, {
      onSuccess: () => {
        toast.success(`Vente validée — ${formatPrice(cart.total())}`);
        cart.clear();
      },
      onError: (e: Error) => toast.error(e.message),
    });
  };

  return (
    <Layout>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Liste produits */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h1 className="text-2xl font-bold">Nouvelle vente</h1>
            <p className="text-sm text-muted-foreground">
              Recherchez un produit, ajustez la quantité et ajoutez au panier
            </p>
          </div>

          <Card className="p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                placeholder="Rechercher un produit..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </Card>

          {products.isLoading ? (
            <Loading />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => {
                const outOfStock = p.quantite === 0;
                return (
                  <Card
                    key={p.id}
                    className={cn(
                      "flex flex-col gap-3 p-3 transition-shadow",
                      outOfStock
                        ? "opacity-50"
                        : "cursor-pointer hover:shadow-md",
                    )}
                    onClick={() => {
                      if (outOfStock) return;
                      cart.add(p, 1);
                      toast.success(`${p.libelle} ajouté`);
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {p.imagePath ? (
                        <img
                          src={p.imagePath}
                          alt={p.libelle}
                          className="h-14 w-14 rounded object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded bg-muted text-muted-foreground">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{p.libelle}</p>
                        <p className="text-sm font-semibold text-primary">
                          {formatPrice(p.prixVente)}
                        </p>
                      </div>
                    </div>
                    <AlertBadge quantity={p.quantite} stockMin={p.stockMin} />
                  </Card>
                );
              })}
              {filtered.length === 0 && (
                <p className="col-span-full py-12 text-center text-sm text-muted-foreground">
                  Aucun produit trouvé
                </p>
              )}
            </div>
          )}
        </div>

        {/* Panier */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <Card className="flex flex-col">
            <div className="flex items-center gap-2 border-b p-4">
              <ShoppingCart className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Panier</h2>
              <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {cart.itemCount()} article(s)
              </span>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-2">
              {cart.items.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Cliquez sur un produit pour l'ajouter
                </p>
              ) : (
                cart.items.map((i) => (
                  <div
                    key={i.product.id}
                    className="flex items-center gap-2 rounded-lg p-2 hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {i.product.libelle}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatPrice(i.product.prixVente)} ×{" "}
                        <strong>{i.quantity}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          cart.setQuantity(i.product.id, i.quantity - 1)
                        }
                        disabled={i.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-sm tabular-nums">
                        {i.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() =>
                          cart.setQuantity(i.product.id, i.quantity + 1)
                        }
                        disabled={i.quantity >= i.product.quantite}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => cart.remove(i.product.id)}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="space-y-3 border-t p-4">
              <div className="flex items-center justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatPrice(cart.total())}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => cart.clear()}
                  disabled={cart.items.length === 0}
                >
                  Vider
                </Button>
                <Button
                  onClick={validate}
                  disabled={cart.items.length === 0 || sale.isPending}
                >
                  {sale.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  Valider
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
