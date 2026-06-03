import { useQuery } from "@tanstack/react-query";
import { ApiService } from "@/services/ApiService";
import { ENDPOINTS } from "@/constants/config";
import type { Category } from "@/models";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => ApiService.get<Category[]>(ENDPOINTS.CATEGORIES),
  });
}
