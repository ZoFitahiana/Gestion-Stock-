// ============================================================
// SERVICE HTTP GÉNÉRIQUE — un seul fichier pour TOUTES les entités
// Utilise CONFIG.API_BASE_URL + endpoint dynamique
// Injecte automatiquement le JWT et gère 401
// ============================================================
import { CONFIG } from "@/constants/config";

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// callback pour notifier le store auth en cas de 401 (sans dépendance circulaire)
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CONFIG.TOKEN_STORAGE_KEY);
}

async function request<T>(
  method: Method,
  endpoint: string,
  body?: unknown,
  options: { isFormData?: boolean; signal?: AbortSignal } = {},
): Promise<T> {
  const url = `${CONFIG.API_BASE_URL}${endpoint}`;
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let payload: BodyInit | undefined;
  if (body !== undefined) {
    if (options.isFormData && body instanceof FormData) {
      payload = body;
    } else {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(body);
    }
  }

  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: payload, signal: options.signal });
  } catch (err) {
    throw new ApiError(
      "Impossible de joindre le serveur. Vérifiez que l'API est démarrée.",
      0,
      err,
    );
  }

  // 401 → déconnexion automatique
  if (res.status === 401) {
    onUnauthorized?.();
    throw new ApiError("Non autorisé", 401);
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : null) ?? `Erreur ${res.status}`;
    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

// API publique du service — réutilisable pour TOUTES les entités
export const ApiService = {
  get: <T>(endpoint: string, signal?: AbortSignal) =>
    request<T>("GET", endpoint, undefined, { signal }),
  post: <T>(endpoint: string, body?: unknown, isFormData = false) =>
    request<T>("POST", endpoint, body, { isFormData }),
  put: <T>(endpoint: string, body?: unknown, isFormData = false) =>
    request<T>("PUT", endpoint, body, { isFormData }),
  patch: <T>(endpoint: string, body?: unknown) => request<T>("PATCH", endpoint, body),
  delete: <T>(endpoint: string) => request<T>("DELETE", endpoint),
};
