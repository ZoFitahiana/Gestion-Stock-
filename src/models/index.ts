// ============================================================
// MODELS — alignés sur le schéma SQL gestion_stock
// ============================================================
import type { Role } from "@/constants/config";

export interface User {
  id: number;
  username: string;
  role: Role;
  createdAt?: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface Type {
  id: number;
  name: string;
  categoryId: number;
  categoryName?: string;
}

export interface Product {
  id: number;
  libelle: string;
  prixAchat: number;
  prixVente: number;
  quantite: number;
  stockMin: number;
  imagePath: string | null;
  categoryId: number | null;
  typeId: number | null;
  categoryName?: string | null;
  typeName?: string | null;
  actif: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type MovementType = "IN" | "OUT";

export interface StockMovement {
  id: number;
  productId: number;
  productLibelle?: string;
  movementType: MovementType;
  quantity: number;
  date: string;
  userId: number;
  username?: string;
  motif: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}
