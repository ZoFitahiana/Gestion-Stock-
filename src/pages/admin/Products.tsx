import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2, Loader2, Search, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useProducts, useProductMutations } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useTypes } from "@/hooks/useTypes";
import { productSchema, type ProductFormValues } from "@/utils/validators";
import { formatPrice } from "@/utils/formatters";
import { AlertBadge } from "@/components/common/AlertBadge";
import { Loading } from "@/components/common/Loading";
import type { Product } from "@/models";

export default function AdminProducts() {
  const products = useProducts();
  const categories = useCategories();
  const types = useTypes();
  const { create, update, remove } = useProductMutations();

  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const filtered =
    products.data?.filter((p) =>
      p.libelle.toLowerCase().includes(search.toLowerCase()),
    ) ?? [];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Produits</h1>
            <p className="text-sm text-muted-foreground">
              Gérez votre catalogue
            </p>
          </div>
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" />
            Nouveau produit
          </Button>
        </div>

        <Card className="p-4">
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher par libellé..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {products.isLoading ? (
            <Loading />
          ) : products.isError ? (
            <p className="py-12 text-center text-sm text-destructive">
              Impossible de charger les produits. Vérifiez l'API ({String(products.error?.message)}).
            </p>
          ) : filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              Aucun produit. Cliquez sur "Nouveau produit" pour commencer.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-14"></TableHead>
                    <TableHead>Libellé</TableHead>
                    <TableHead>Catégorie</TableHead>
                    <TableHead className="text-right">Prix vente</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="w-24 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        {p.imagePath ? (
                          <img
                            src={p.imagePath}
                            alt={p.libelle}
                            className="h-10 w-10 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-muted-foreground">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{p.libelle}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {p.categoryName ?? "—"}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatPrice(p.prixVente)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {p.quantite}
                      </TableCell>
                      <TableCell>
                        <AlertBadge quantity={p.quantite} stockMin={p.stockMin} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditing(p)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setToDelete(p)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </div>

      <ProductDialog
        open={creating || !!editing}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        product={editing}
        categories={categories.data ?? []}
        types={types.data ?? []}
        onSubmit={(values) => {
          if (editing) {
            update.mutate(
              { id: editing.id, data: values },
              {
                onSuccess: () => {
                  toast.success("Produit mis à jour");
                  setEditing(null);
                },
                onError: (e: Error) => toast.error(e.message),
              },
            );
          } else {
            create.mutate(values, {
              onSuccess: () => {
                toast.success("Produit créé");
                setCreating(false);
              },
              onError: (e: Error) => toast.error(e.message),
            });
          }
        }}
        pending={create.isPending || update.isPending}
      />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer "{toDelete?.libelle}" ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!toDelete) return;
                remove.mutate(toDelete.id, {
                  onSuccess: () => {
                    toast.success("Produit supprimé");
                    setToDelete(null);
                  },
                  onError: (e: Error) => toast.error(e.message),
                });
              }}
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}

interface DialogProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  categories: { id: number; name: string }[];
  types: { id: number; name: string; categoryId: number }[];
  onSubmit: (values: ProductFormValues) => void;
  pending: boolean;
}

function ProductDialog({
  open,
  onClose,
  product,
  categories,
  types,
  onSubmit,
  pending,
}: DialogProps) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    values: {
      libelle: product?.libelle ?? "",
      prixAchat: product?.prixAchat ?? 0,
      prixVente: product?.prixVente ?? 0,
      quantite: product?.quantite ?? 0,
      stockMin: product?.stockMin ?? 0,
      imagePath: product?.imagePath ?? "",
      categoryId: product?.categoryId ?? null,
      typeId: product?.typeId ?? null,
      actif: product?.actif ?? true,
    },
  });

  const categoryId = form.watch("categoryId");
  const filteredTypes = categoryId
    ? types.filter((t) => t.categoryId === Number(categoryId))
    : types;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{product ? "Modifier" : "Nouveau"} produit</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2 space-y-2">
            <Label>Libellé</Label>
            <Input {...form.register("libelle")} />
          </div>
          <div className="space-y-2">
            <Label>Prix d'achat</Label>
            <Input type="number" step="0.01" {...form.register("prixAchat", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label>Prix de vente</Label>
            <Input type="number" step="0.01" {...form.register("prixVente", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label>Quantité</Label>
            <Input type="number" {...form.register("quantite", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label>Stock minimum</Label>
            <Input type="number" {...form.register("stockMin", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label>Catégorie</Label>
            <Select
              value={categoryId ? String(categoryId) : ""}
              onValueChange={(v) => {
                form.setValue("categoryId", v ? Number(v) : null);
                form.setValue("typeId", null);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choisir..." />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select
              value={form.watch("typeId") ? String(form.watch("typeId")) : ""}
              onValueChange={(v) =>
                form.setValue("typeId", v ? Number(v) : null)
              }
              disabled={!categoryId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choisir..." />
              </SelectTrigger>
              <SelectContent>
                {filteredTypes.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2 space-y-2">
            <Label>URL de l'image (optionnel)</Label>
            <Input placeholder="https://..." {...form.register("imagePath")} />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              {product ? "Mettre à jour" : "Créer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
