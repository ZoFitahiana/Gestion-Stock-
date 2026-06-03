import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "@/services/ApiService";
import { ENDPOINTS } from "@/constants/config";
import type { StockMovement } from "@/models";
import type { CartItem } from "@/stores/cartStore";

export function useStockMovements() {
  return useQuery({
    queryKey: ["stock-movements"],
    queryFn: () => ApiService.get<StockMovement[]>(ENDPOINTS.STOCK_MOVEMENTS),
  });
}

export function useSaleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (items: CartItem[]) => {
      // Pour chaque item du panier → 1 mouvement OUT
      const results = await Promise.all(
        items.map((i) =>
          ApiService.post<StockMovement>(ENDPOINTS.STOCK_MOVEMENTS, {
            productId: i.product.id,
            movementType: "OUT",
            quantity: i.quantity,
            motif: "Vente",
          }),
        ),
      );
      return results;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["stock-movements"] });
    },
  });
}

export function useStockInMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { productId: number; quantity: number; motif?: string }) =>
      ApiService.post<StockMovement>(ENDPOINTS.STOCK_MOVEMENTS, {
        ...payload,
        movementType: "IN",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["stock-movements"] });
    },
  });
}
