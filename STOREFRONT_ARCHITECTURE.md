# Kuluu Multi-Tenant Storefront — Architecture & Implementation Plan

## Summary

Kuluu is a multi-tenant storefront platform across three projects. The core problem:
**how does a seller's store config and products connect to the correct theme template for shoppers?**

**Answer: hostname-based tenant resolution + public API endpoints.**

Each seller gets a subdomain (`aminas-boutique.kuluu-store.com`). The storefront reads
the hostname on boot, resolves the seller identity, then loads store config and products
from public API endpoints. The seller identifier never appears in the URL path. Every
seller's store looks and behaves like a completely independent website.

---

## Architecture Overview

```
Seller sets up store + manages products in Kuluu Dashboard
        ↓
Backend stores: storeConfig, products, branding, heroSlides, storeSlug
        ↓
Shopper visits aminas-boutique.kuluu-store.com
        ↓
Storefront reads hostname → extracts "aminas-boutique"
        ↓
Step 1: GET /api/public/store/resolve?host=aminas-boutique.kuluu-store.com
        → returns store identity, branding, heroSlides (fast, lightweight)
        ↓
Step 2: GET /api/public/store/aminas-boutique/products?page=1&pageSize=20
        → returns paginated seller products (per page, on demand)
        ↓
Storefront renders correct theme with seller's branding + real products
```

### Local vs Production URLs

| Environment | URL | How slug is read |
|---|---|---|
| Local dev | `aminas-boutique.localhost:3000` | Extract from hostname |
| Local fallback | `localhost:3000?store=aminas-boutique` | Query param |
| Production | `aminas-boutique.kuluu-store.com` | Extract from hostname |

---

## Public API Endpoints Needed

| Method | Endpoint | Used by | Auth |
|---|---|---|---|
| `GET` | `/api/public/store/resolve?host=` | App boot | None |
| `GET` | `/api/public/store/{slug}/products` | Shop page, Home featured | None |
| `GET` | `/api/public/store/{slug}/products/{id}` | Product detail page | None |

All three are **public — no token required.** Only returns data for `Active` stores.

---

## Implementation Plan

### Priority Order

| # | Task | Project |
|---|---|---|
| 1 | Auto-generate `storeSlug` on store setup | Backend |
| 2 | `GET /api/public/store/resolve` endpoint | Backend |
| 3 | `GET /api/public/store/{slug}/products` endpoint | Backend |
| 4 | `GET /api/public/store/{slug}/products/{id}` endpoint | Backend |
| 5 | CORS update for `*.localhost` + `*.kuluu-store.com` | Backend |
| 6 | `StoreContext` — resolve store on boot, share globally | Storefront |
| 7 | `resolveStore()` helper + update `App.js` | Storefront |
| 8 | Update `product-slice.js` with async thunks | Storefront |
| 9 | Update `Home.js` per theme — use context + real products | Storefront |
| 10 | Update `ShopGridStandard` — paginated products from API | Storefront |
| 11 | Update `Product` detail page — fetch single product | Storefront |
| 12 | Theme `config.js` files — defaults/shape only | Storefront |
| 13 | Show store URL in seller's My Store overview | Kuluu |

---

## 1. Backend (C#)

### A. Auto-generate store slug

When the seller saves their store name, auto-generate a URL-safe slug:

```
"Amina's Boutique"  →  aminas-boutique
"Tech Hub KE"       →  tech-hub-ke
```

Store it as `storeSlug` on the `StoreConfig` row. Return it in
`GET /api/seller/store/config` so the dashboard can display the store URL.

### B. `GET /api/public/store/resolve?host={hostname}`

Lightweight endpoint — returns store identity and display config only.
Does **not** include the full product catalog (products load separately).

**Response:**
```json
{
  "storeSlug": "aminas-boutique",
  "storeName": "Amina's Boutique",
  "themeSlug": "elegant-fashion",
  "primaryColor": "#D4AF37",
  "secondaryColor": "#1A1A1A",
  "fontPair": "classic",
  "logoUrl": "https://...",
  "heroSlides": [
    {
      "title": "New Arrivals",
      "subtitle": "Shop the latest looks",
      "imageUrl": "https://...",
      "buttonText": "Shop now",
      "buttonLink": "/shop",
      "sortOrder": 1
    }
  ],
  "about": "...",
  "contactEmail": "hello@aminas.com",
  "contactPhone": "+254 700 000 000",
  "shippingPolicy": "...",
  "instagram": "@aminasboutique"
}
```

- Returns `404` if host not found or store status is not `Active`
- Strip port from host before lookup: `aminas-boutique.localhost:3000` → `aminas-boutique.localhost`
- Extract subdomain: take everything before the first `.`

### C. `GET /api/public/store/{slug}/products`

Paginated product catalog for the shop page and homepage featured grid.

**Query params:**
| Param | Type | Default | Description |
|---|---|---|---|
| `page` | int | 1 | Page number |
| `pageSize` | int | 20 | Items per page |
| `category` | string | — | Filter by category |
| `sort` | string | `newest` | `newest`, `price-asc`, `price-desc` |
| `featured` | bool | — | `true` returns featured products only (homepage) |
| `search` | string | — | Search by name |

**Response:**
```json
{
  "data": [
    {
      "id": "...",
      "name": "Silk Midi Dress",
      "price": 4500,
      "compareAtPrice": 6000,
      "category": "Dresses",
      "images": ["https://..."],
      "isFeatured": true,
      "inStock": true,
      "variants": [
        { "id": "...", "size": "S", "color": "Black", "quantity": 12 }
      ]
    }
  ],
  "total": 48,
  "page": 1,
  "pageSize": 20,
  "totalPages": 3
}
```

- Only returns products where `isActive = true`
- Only returns products belonging to the seller identified by `slug`

### D. `GET /api/public/store/{slug}/products/{id}`

Single product for the product detail page.

**Response:** Same shape as a single item in the products array above,
plus `description`, `shippingPolicy`, full `variants` array.

- Returns `404` if product not found or not active

### E. Update CORS policy

```csharp
builder.Services.AddCors(options => {
    options.AddPolicy("KuluuPolicy", policy => {
        policy.SetIsOriginAllowed(origin => {
            var host = new Uri(origin).Host;
            return host.EndsWith(".localhost") ||
                   host.EndsWith(".kuluu-store.com") ||
                   host == "localhost";
        })
        .AllowAnyHeader()
        .AllowAnyMethod();
    });
});
```

---

## 2. Kuluu Storefront

### State Management Strategy

| State | Tool | Reason |
|---|---|---|
| Store identity (slug, branding, theme) | React Context | Set once on boot, never changes per session |
| Products, cart, wishlist, compare | Redux (existing) | Already set up, changes frequently |

### A. `.env.local`

```env
DANGEROUSLY_DISABLE_HOST_CHECK=true
REACT_APP_API_BASE=http://localhost:32622/FashionHouseBackend/api
```

### B. `src/context/StoreContext.js` — new file

Resolves the store once on boot. Every page and component can read
`storeSlug` and store config without re-fetching.

```js
import { createContext, useContext, useState, useEffect } from "react";

const StoreContext = createContext(null);

function resolveStore() {
  const host = window.location.host;
  return fetch(
    `${process.env.REACT_APP_API_BASE}/public/store/resolve?host=${host}`
  ).then(res => res.ok ? res.json() : null);
}

export function StoreProvider({ children }) {
  const [storeConfig, setStoreConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resolveStore()
      .then(cfg => setStoreConfig(cfg))
      .finally(() => setLoading(false));
  }, []);

  return (
    <StoreContext.Provider value={{ storeConfig, loading }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
```

### C. `src/index.js` — wrap app with StoreProvider

```js
import { StoreProvider } from "./context/StoreContext";

root.render(
  <StoreProvider>
    <App />
  </StoreProvider>
);
```

### D. `src/App.js` — simplified ThemedHome

```jsx
import { useStore } from "./context/StoreContext";

const ThemedHome = () => {
  const { storeConfig, loading } = useStore();

  if (loading) return <Preloader />;
  if (!storeConfig) return <NotFound />;

  const theme = themes[storeConfig.themeSlug] || themes[DEFAULT_THEME];
  const { Home } = theme;
  return <Home />;
};
```

### E. `src/store/slices/product-slice.js` — add async thunks

Replace the current static slice with API-driven async fetching.

```js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API = process.env.REACT_APP_API_BASE;

export const fetchProducts = createAsyncThunk(
  'product/fetchProducts',
  async ({ storeSlug, page = 1, pageSize = 20, category, sort, featured, search }) => {
    const params = new URLSearchParams({ page, pageSize });
    if (category) params.set('category', category);
    if (sort)     params.set('sort', sort);
    if (featured) params.set('featured', true);
    if (search)   params.set('search', search);
    const res = await fetch(
      `${API}/public/store/${storeSlug}/products?${params}`
    );
    return res.json();
  }
);

export const fetchProductById = createAsyncThunk(
  'product/fetchProductById',
  async ({ storeSlug, productId }) => {
    const res = await fetch(
      `${API}/public/store/${storeSlug}/products/${productId}`
    );
    return res.json();
  }
);

const productSlice = createSlice({
  name: 'product',
  initialState: {
    products: [],
    selectedProduct: null,
    total: 0,
    totalPages: 1,
    currentPage: 1,
    loading: false,
    error: null,
  },
  reducers: {
    setProducts(state, action) { state.products = action.payload; },
    clearSelectedProduct(state) { state.selectedProduct = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.data;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.page;
      })
      .addCase(fetchProducts.rejected, (state) => { state.loading = false; state.error = 'Failed to load products.'; })
      .addCase(fetchProductById.fulfilled, (state, action) => { state.selectedProduct = action.payload; });
  },
});

export const { setProducts, clearSelectedProduct } = productSlice.actions;
export default productSlice.reducer;
```

### F. Each `Home.js` — reads from context + dispatches featured products

```jsx
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useStore } from "../../context/StoreContext";
import { fetchProducts } from "../../store/slices/product-slice";
import defaultConfig from "./config";

const Home = () => {
  const dispatch = useDispatch();
  const { storeConfig } = useStore();
  const { products: featuredProducts, loading } = useSelector(s => s.product);

  // Merge theme defaults with live seller data
  const config = { ...defaultConfig, ...storeConfig };

  useEffect(() => {
    if (storeConfig?.storeSlug) {
      dispatch(fetchProducts({ storeSlug: storeConfig.storeSlug, featured: true, pageSize: 8 }));
    }
  }, [storeConfig?.storeSlug]);

  return (
    <div style={{ "--primary": config.primaryColor, "--secondary": config.secondaryColor }}>
      {/* Hero banner — from storeConfig.heroSlides */}
      {/* Featured products — from Redux products state */}
      {/* About, contact, etc. — from storeConfig */}
    </div>
  );
};
```

### G. `ShopGridStandard` — paginated products from API

```jsx
const ShopGridStandard = () => {
  const dispatch = useDispatch();
  const { storeConfig } = useStore();
  const { products, totalPages, currentPage, loading } = useSelector(s => s.product);
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    if (storeConfig?.storeSlug) {
      dispatch(fetchProducts({
        storeSlug: storeConfig.storeSlug,
        page: currentPage, pageSize: 20, category, sort
      }));
    }
  }, [storeConfig?.storeSlug, category, sort, currentPage]);

  // render product grid + pagination
};
```

### H. `Product` detail page — fetch single product

```jsx
const Product = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { storeConfig } = useStore();
  const { selectedProduct } = useSelector(s => s.product);

  useEffect(() => {
    if (storeConfig?.storeSlug) {
      dispatch(fetchProductById({ storeSlug: storeConfig.storeSlug, productId: id }));
    }
  }, [storeConfig?.storeSlug, id]);

  // render product detail
};
```

### I. Theme `config.js` files — shape/defaults only

```js
// themes/elegant-fashion/config.js
const config = {
  id: "elegant-fashion",
  primaryColor: "#000000",
  secondaryColor: "#ffffff",
  fontPair: "classic",
  storeName: "",
  logoUrl: null,
  heroSlides: [],
  about: "",
  contactEmail: "",
  contactPhone: "",
  instagram: "",
};
export default config;
```

---

## 3. Kuluu Dashboard

### A. Show seller their store URL after publish

In `SdMyStoreScreen` overview, add a store URL card after the status banner.
The `storeSlug` comes from `getStoreConfig` response.

```jsx
{currentSlug && (
  <div className="ms-store-url-card">
    <span className="ms-store-url-label">Your store URL</span>
    <div className="ms-store-url-row">
      <span className="ms-store-url-text">
        {currentSlug}.kuluu-store.com
      </span>
      <button onClick={() =>
        navigator.clipboard.writeText(`https://${currentSlug}.kuluu-store.com`)
      }>
        Copy
      </button>
      <a
        href={`http://${currentSlug}.localhost:3000`}
        target="_blank" rel="noreferrer"
      >
        Preview
      </a>
    </div>
  </div>
)}
```

### B. `getStoreConfig` must return `storeSlug`

Ensure the backend returns `storeSlug` in `GET /api/seller/store/config`
so the dashboard can build and display the store URL after publish.

---

## Data Flow Summary

```
                    ┌─────────────────────────────┐
                    │        Backend (C#)          │
                    │                              │
                    │  StoreConfig (per seller)    │
                    │  ├── storeSlug               │
                    │  ├── themeSlug               │
                    │  ├── branding                │
                    │  └── heroSlides              │
                    │                              │
                    │  Products (per seller)       │
                    │  ├── name, price, images     │
                    │  ├── category, variants      │
                    │  └── isFeatured, isActive    │
                    └──────────┬──────────────────┘
                               │ Public API (no auth)
              ┌────────────────┼────────────────────┐
              │                │                    │
    /resolve?host=    /products?featured   /products/{id}
              │                │                    │
    ┌─────────▼────────────────▼────────────────────▼──┐
    │              Kuluu Storefront                      │
    │                                                    │
    │  StoreContext (boot once)                          │
    │  ├── storeSlug, storeName, themeSlug               │
    │  ├── branding (primaryColor, fontPair...)          │
    │  └── heroSlides                                    │
    │                                                    │
    │  Redux Store                                       │
    │  ├── products[]  (fetched per page)                │
    │  ├── selectedProduct                               │
    │  ├── cart, wishlist, compare                       │
    │  └── pagination (page, totalPages)                 │
    │                                                    │
    │  Theme Components                                  │
    │  ├── Home.js      → heroSlides + featured products │
    │  ├── ShopGrid     → paginated products + filters   │
    │  └── Product.js   → single product detail         │
    └────────────────────────────────────────────────────┘
```

---

## Local Testing Flow

```
Step 1 — Run all three projects:
  Backend      →  localhost:32622
  Kuluu        →  localhost:5173
  Storefront   →  localhost:3000

Step 2 — Seller sets up store in Kuluu:
  Wizard completes → backend assigns storeSlug = "aminas-boutique"
  Seller adds products via Products screen

Step 3 — Open the store in browser:
  http://aminas-boutique.localhost:3000

Step 4 — Storefront boot sequence:
  GET /api/public/store/resolve?host=aminas-boutique.localhost:3000
  ← { themeSlug: "elegant-fashion", branding: {...}, heroSlides: [...] }

Step 5 — Home page loads featured products:
  GET /api/public/store/aminas-boutique/products?featured=true&pageSize=8
  ← { data: [...], total: 8 }

Step 6 — Seller's store renders with real branding + real products
```

> **Note:** `aminas-boutique.localhost` resolves to `127.0.0.1` automatically
> in Chrome and Edge — no hosts file changes or DNS tools needed.

---

## Production Deployment Checklist

- [ ] Wildcard DNS record: `*.kuluu-store.com` → your server IP
- [ ] SSL wildcard certificate for `*.kuluu-store.com`
- [ ] `GET /api/public/store/resolve` deployed and tested
- [ ] `GET /api/public/store/{slug}/products` deployed and tested
- [ ] `GET /api/public/store/{slug}/products/{id}` deployed and tested
- [ ] CORS policy includes `*.kuluu-store.com`
- [ ] Storefront `REACT_APP_API_BASE` points to production backend
- [ ] Seller dashboard shows correct production store URL after publish
- [ ] Products marked `isActive = true` are visible on storefront
- [ ] Products marked `isActive = false` are hidden from storefront
