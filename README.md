# ShopStream Storefront UI

Next.js 14 (React 18) shopper UI. It talks to the `storefront-api` repository over
HTTP only.

**Status:** Phase 1 (catalog and orders).

## Setup

Requires Node 18.18 or newer and the API running on port 8000.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | API base URL. The only setting; no keys. |

## Pages

| Page | What it does |
|---|---|
| `/` | Product grid with paging |
| `/products/[id]` | Detail, stock badge, add to order |
| `/cart` | Cart and checkout by email |
| `/orders` | Look an order up by number and email |
| `/orders/[number]` | Confirmation and order detail |

The cart is saved in the browser. The lookup email is kept in session storage so
it never appears in a page URL. Search arrives in Phase 2.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build, including type check |
| `npm run typecheck` | Type check only |
| `npm run gen:api` | Regenerate `lib/api-types.ts` from the running API |

Run `gen:api` after any API change. A broken contract then shows up as a type error.

## Layout

```
app/          pages (they fetch data)
components/   presentational components (they render it)
lib/api.ts    the only place that calls fetch
lib/cart.tsx  cart state (React context + localStorage)
```
