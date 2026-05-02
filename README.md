# Kuluu Fashion

A React 19 + Vite single-page application for a fashion e-commerce platform targeting the Kenyan market.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI | React 19 |
| Routing | React Router DOM v7 |
| Build | Vite 8 |
| Icons | Lucide React |
| Styling | Pure CSS (component-scoped) |
| State | React Context + useReducer |
| Auth | JWT (decoded client-side) |
| Payments | M-Pesa / Card (UI only) |

No TypeScript. No CSS framework. No external state library.

---

## Getting Started

```bash
npm install
npm run dev       # http://localhost:5173
```

```bash
npm run build     # production build → /dist
npm run preview   # preview production build locally
npm run lint      # ESLint
```

---

## Project Structure

```
src/
├── components/
│   ├── Button/
│   ├── Footer/
│   ├── Input/
│   ├── Navbar/
│   ├── ProductCard/
│   └── ProtectedRoute/
├── context/
│   └── AuthContext.jsx       # Auth state, session management
├── pages/
│   ├── AdminLogin/
│   ├── Checkout/
│   ├── Dashboard/
│   ├── Home/
│   ├── Login/
│   ├── ProductDetail/
│   ├── SellerLogin/
│   └── Shop/
├── services/
│   ├── api.js                # API calls + mock product API
│   └── mockData.js           # Hardcoded product catalog
└── index.css                 # Global design system (CSS variables)
```

---

## Routes

| Route | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/shop` | Shop | Public |
| `/product/:id` | Product Detail | Public |
| `/checkout` | Checkout | Public |
| `/login` | Customer Login / Register | Public |
| `/seller-login` | Seller / Owner Login | Public |
| `/admin-login` | Admin Login | Public |
| `/dashboard` | Dashboard | Protected |

---

## Authentication & Authorization

### Login Portals

Each role has a dedicated login page. After login the JWT is decoded client-side and the role is verified — a token with the wrong role is rejected with "Access denied".

| Portal | Route | Allowed Roles |
|---|---|---|
| Customer | `/login` | `User` |
| Seller | `/seller-login` | `Seller`, `Owner` |
| Admin | `/admin-login` | `Admin` |

Customer registration is available at `/login`. Seller and Owner accounts are created by an Admin from inside the dashboard.

### Session Storage

Five keys are persisted in `localStorage`:

| Key | Value |
|---|---|
| `kuluu_token` | JWT access token |
| `kuluu_role` | Decoded role |
| `kuluu_user` | First name |
| `kuluu_refresh_token` | Refresh token |
| `kuluu_expiration` | Token expiry (ISO string) |

On app load, if the stored token is already expired the session is cleared before anything renders.

### Token Refresh

The access token is refreshed automatically **1 minute before expiry** via `POST /Auth/refresh-token`. On success, all session keys are updated silently. On failure, the user is logged out.

### Idle Timeout

Users are logged out after **3 minutes of inactivity** (no mouse, keyboard, scroll, or touch events). On timeout the token is revoked server-side and the user is redirected to their role's login page.

### Role-Based Redirects

Logout, idle timeout, and token refresh failure all redirect to the correct login page based on role:

| Role | Redirect |
|---|---|
| `Admin` | `/admin-login` |
| `Seller` / `Owner` | `/seller-login` |
| `User` | `/login` |

### Dashboard Views

The `/dashboard` route renders a different layout based on the authenticated role:

| Role | View |
|---|---|
| `Admin` | Full admin panel — manage users, orders, settings |
| `Seller` / `Owner` | Seller panel — inventory, collections |
| `User` | Customer panel — orders, profile |

---

## API

Base URL: `http://192.168.8.99:32622/FashionHouseBackend/api`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/Auth/register` | Customer self-registration |
| POST | `/Auth/login` | Login (all roles) |
| POST | `/Auth/refresh-token` | Refresh access token |
| POST | `/Auth/revoke-token` | Revoke token on logout |
| POST | `/Auth/admin/register` | Admin creates Seller/Customer account |
| GET | `/Users` | List all users (paginated) |
| GET | `/Users/search` | Search user by email, phone, or ID |
| PATCH | `/Users/{id}/status` | Toggle user active/inactive status |

Product data is mocked locally in `src/services/mockData.js` (6 items, prices in KES).

---

## Design System

Global CSS variables are defined in `src/index.css`:

- **Primary colour:** `#00327d`
- **Typography:** Noto Serif (headlines) / Manrope (body)
- **Responsive grid:** `auto-fill` with `minmax(280px, 1fr)` on desktop, `200px` on mobile
- **Glassmorphism** utilities for cards and the navbar

Each component has a co-located CSS file using a component-specific class prefix (e.g. `db-` for Dashboard, `usr-` for the Users module).
