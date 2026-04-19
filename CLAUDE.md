# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start Vite dev server with HMR
npm run build     # Production build to /dist
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

No test framework is configured.

## Architecture

**Kuluu** is a React 19 + Vite SPA for a fashion e-commerce platform. All routing is client-side via React Router DOM.

### Route → Page mapping

| Route | Page component | Notes |
|---|---|---|
| `/` | `Home` | Hero, featured products, categories |
| `/shop` | `Shop` | Filterable product grid with sidebar |
| `/product/:id` | `ProductDetail` | Image gallery, size/color selection |
| `/checkout` | `Checkout` | Shipping form, M-Pesa/card options |
| `/login` | `Login` | Toggle login/register, customer/seller role |
| `/dashboard` | `Dashboard` | Role-based views: customer, seller, admin |

Every route is wrapped with a shared `Navbar` and `Footer` defined in `src/App.jsx`.

### Data layer

All data is mocked — there is no backend.

- [src/services/mockData.js](src/services/mockData.js) — hardcoded product catalog (6 items, prices in KES)
- [src/services/api.js](src/services/api.js) — simulated async API (`getProducts`, `getProductById`, `getProductsByCategory`) with 300–500 ms artificial delays

State management is local `useState` only — no Redux, Zustand, or Context.

### Styling

- Pure CSS with CSS modules per component (e.g., `Button.css` co-located with `Button.jsx`)
- Global design system lives in [src/index.css](src/index.css): CSS variables for color (`--primary: #00327d`), spacing scale, typography (Noto Serif headlines / Manrope body), and glassmorphism utilities
- No Tailwind, no CSS-in-JS
- Responsive grid uses `auto-fill` with `minmax(280px, 1fr)` on desktop, `200px` on mobile

### Reusable components

Located in `src/components/`. Each has a co-located CSS file:

- `Button` — `variant` prop (`primary` | `secondary`), `size` prop (`md` | `lg`)
- `Input` — wraps `<input>` with label and error-state support
- `ProductCard` — used in both Home and Shop grids
- `Navbar` — sticky glass nav with mobile hamburger
- `Footer` — global footer

### Key constraints

- JavaScript only (no TypeScript)
- The `src/styles/` directory exists but is empty
- Authentication, cart persistence, and checkout processing are UI-only (not implemented)
