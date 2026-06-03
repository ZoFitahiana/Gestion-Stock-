import { useQuery } from "@tanstack/react-query";
import { ApiService } from "@/services/ApiService";
import { ENDPOINTS } from "@/constants/config";
import type { Type } from "@/models";

export function useTypes() {
  return useQuery({
    queryKey: ["types"],
    queryFn: () => ApiService.get<Type[]>(ENDPOINTS.TYPES),
  });
}
