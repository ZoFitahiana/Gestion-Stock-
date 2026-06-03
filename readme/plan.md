
# Gestion de Stock — Plan de livraison

API cible : `http://localhost:8080` (configurable via `src/constants/config.js`).

## Lot 1 — livré dans ce tour

Fondations complètes + boucle métier critique (login → admin produits → vente vendeur).

### Architecture MVC
```
src/
├── constants/
│   └── config.ts            # CONFIG.API_BASE_URL + ENDPOINTS
├── services/
│   └── ApiService.ts        # service générique GET/POST/PUT/DELETE + JWT + 401 interceptor
├── models/
│   └── index.ts             # User, Category, Type, Product, StockMovement
├── hooks/
│   ├── useAuth.ts           # login/register/logout/me
│   ├── useProducts.ts       # CRUD produits
│   ├── useCategories.ts
│   ├── useTypes.ts
│   ├── useStock.ts          # mouvements + ventes
│   └── useUsers.ts          # admin uniquement
├── stores/
│   ├── authStore.ts         # Zustand : user + token
│   └── cartStore.ts         # panier vendeur
├── components/
│   ├── layout/Sidebar.tsx + Layout.tsx + Header.tsx
│   ├── common/Loading, EmptyState, AlertBadge, ProtectedRoute
│   └── ui/ (shadcn déjà présent)
├── pages/                   # composants React purs (pas de TanStack ici)
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── admin/Dashboard, Users, Products, Categories, Types, Stock, History
│   └── vendeur/Dashboard, Vente, History
├── utils/
│   ├── formatters.ts        # formatPrice, formatDate
│   └── validators.ts
└── routes/                  # fichiers TanStack ultra-minces : { component: Page }
```

### Contenu Lot 1
1. **Constants + ApiService générique** : un seul service pour toutes les entités, injection JWT auto, 401 → logout.
2. **Models TypeScript** alignés sur le schéma SQL.
3. **authStore (Zustand)** + `useAuth` hook (login, register, logout, hydrate `/auth/me`).
4. **Layout** : Sidebar repliable (Lucide), Header avec user + logout, responsive.
5. **ProtectedRoute** : composant guard par rôle (ADMIN / VENDEUR).
6. **Pages** :
   - `/login` (username + password)
   - `/register` (auto rôle VENDEUR)
   - `/admin/dashboard` (placeholder stats — branché Lot 2)
   - `/admin/products` (CRUD complet : table + dialog formulaire + alerte stock < 5)
   - `/vendeur/dashboard` (placeholder)
   - `/vendeur/vente` (recherche live + panier multi-produits + validation + décrément stock)
7. **Redirection post-login** selon rôle.
8. **Toasts Sonner** sur toutes les actions.
9. **Design** : palette bleu pro, alertes rouge/orange, design tokens dans `styles.css`.

## Lot 2 (tour suivant — à valider après Lot 1)
- Admin : Users CRUD, Categories CRUD, Types CRUD (avec liaison catégorie), Stock IN, History global + filtres + export CSV
- Vendeur : Dashboard stats perso, History perso + filtre produit
- Recharts sur dashboards admin (top produits, top vendeurs, totaux)

## Points techniques
- Le préfixe `_authenticated/admin/` dans `src/routes/` est invisible côté URL (`/admin/...`). C'est juste un dossier de garde côté plateforme.
- Les fichiers `src/routes/*.tsx` font 3 lignes : `createFileRoute(...)({ component: PageImportée })`. Toute votre logique vit dans `src/pages/`.
- Reset du projet RN1 : suppression des fichiers spécifiques RN1 (services, store, pages traffic), conservation du squelette template et `styles.css` réécrit.
