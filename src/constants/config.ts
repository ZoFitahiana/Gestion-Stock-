// ============================================================
// CONFIGURATION GLOBALE
// Pour brancher un autre backend : changer UNIQUEMENT API_BASE_URL
// ============================================================

export const CONFIG = {
  API_BASE_URL: "http://localhost:8080",
  APP_NAME: "Gestion Stock",
  VERSION: "1.0.0",
  DEFAULT_ROLE: "VENDEUR" as const,
  STOCK_ALERT_THRESHOLD: 5,
  TOKEN_STORAGE_KEY: "gs.token",
};

export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    ME: "/auth/me",
  },
  USERS: "/users",
  CATEGORIES: "/categories",
  TYPES: "/types",
  PRODUCTS: "/products",
  STOCK_MOVEMENTS: "/stock-movements",
  STATS: "/stats",
} as const;

export const ROLES = {
  ADMIN: "ADMIN",
  VENDEUR: "VENDEUR",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
