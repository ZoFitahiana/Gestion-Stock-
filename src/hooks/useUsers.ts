import { useQuery } from "@tanstack/react-query";
import { ApiService } from "@/services/ApiService";
import { ENDPOINTS } from "@/constants/config";
import type { User } from "@/models";

export function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: () => ApiService.get<User[]>(ENDPOINTS.USERS),
  });
}
