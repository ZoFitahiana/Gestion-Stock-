import { create } from "zustand";
import type { Product } from "@/models";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  add: (product: Product, quantity: number) => void;
  remove: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clear: () => void;
  total: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  add: (product, quantity) =>
    set((s) => {
      const existing = s.items.find((i) => i.product.id === product.id);
      const requested = (existing?.quantity ?? 0) + quantity;
      const finalQty = Math.min(requested, product.quantite);
      if (existing) {
        return {
          items: s.items.map((i) =>
            i.product.id === product.id ? { ...i, quantity: finalQty } : i,
          ),
        };
      }
      return { items: [...s.items, { product, quantity: finalQty }] };
    }),
  remove: (productId) =>
    set((s) => ({ items: s.items.filter((i) => i.product.id !== productId) })),
  setQuantity: (productId, quantity) =>
    set((s) => ({
      items: s.items.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.product.quantite)) }
          : i,
      ),
    })),
  clear: () => set({ items: [] }),
  total: () =>
    get().items.reduce((sum, i) => sum + i.product.prixVente * i.quantity, 0),
  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
