# Beauty Flow: storefront and admin back office

React 19 single-page app for the Beauty Flow cosmetics shop. It talks to the Laravel API in `../beauty_flow_backend_api`. Architecture diagrams live in [`../beauty_flow_backend_api/docs/ARCHITECTURE.md`](../beauty_flow_backend_api/docs/ARCHITECTURE.md).

## What's inside

| Area | Screens |
|---|---|
| Storefront | Home, Shop (search, category/brand/price/stock filters, sort, pagination), Product detail (stock status, reviews), Cart (server price and stock check), Checkout (cash on delivery) |
| Customer account | Orders with progress timeline and cancel, Wishlist, Profile, Change password, E-mail verification |
| Admin | Dashboard, Items, Categories, Subcategories, Brands, Suppliers, Supplier performance, Orders workflow, Inventory (stock, batches, alerts, movement ledger, adjustments), Goods received notes, Customers, Reviews moderation, Wishlist insights, Reports with CSV export, Administrators, Notifications |

## Setup

```bash
npm install
cp .env.example .env    # set VITE_API_URL to the API address
npm run dev             # http://localhost:5173
```

| Variable | Default | Meaning |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8000` | Laravel API base URL |
| `VITE_API_TIMEOUT` | `30000` | Request timeout in ms |
| `VITE_CURRENCY` | `LKR` | Currency label for prices |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Vitest component and unit tests (jsdom) |
| `npm run test:e2e` | Playwright end-to-end tests against the real API |

### End-to-end tests

`npm run test:e2e` starts the API with PHP's built-in server on port 8001 using the dedicated `BEAUTYFLOW_E2E` database, starts Vite on port 5174, resets that database with `migrate:fresh` and the `DemoDataSeeder`, then drives installed Google Chrome (`PW_CHANNEL=msedge` to use Edge). The setup refuses to run unless the backend resolves a database whose name ends in `_E2E`, so the development database is never touched.

Requirements: the backend's `composer install` done, SQL Server reachable with the credentials in the backend `.env`, and an empty `BEAUTYFLOW_E2E` database created once.

## Project layout

```
src/
  api/          axios clients (admin token, customer token) and endpoint modules
  components/   layout pieces, ProtectedRoute guards, ui/Kit shared UI
  context/      AuthContext (admin), CustomerAuthContext (customer session, cart, wishlist)
  features/     account/* and admin/* screens
  hooks/        useAsync
  pages/        storefront pages
  routes/       router (admin screens are lazy-loaded)
  utils/        formatting, errors, validation, downloads
e2e/            Playwright specs
```
