import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiService } from "@/services/ApiService";
import { ENDPOINTS } from "@/constants/config";
import type { Product } from "@/models";

const KEY = ["products"];

export function useProducts() {
  return useQuery({
    queryKey: KEY,
    queryFn: () => ApiService.get<Product[]>(ENDPOINTS.PRODUCTS),
  });
}

export function useProductMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: KEY });

  return {
    create: useMutation({
      mutationFn: (data: Partial<Product>) =>
        ApiService.post<Product>(ENDPOINTS.PRODUCTS, data),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, data }: { id: number; data: Partial<Product> }) =>
        ApiService.put<Product>(`${ENDPOINTS.PRODUCTS}/${id}`, data),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: number) => ApiService.delete(`${ENDPOINTS.PRODUCTS}/${id}`),
      onSuccess: invalidate,
    }),
  };
}
