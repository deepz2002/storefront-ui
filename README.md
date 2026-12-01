# ShopStream Storefront UI

Next.js 14 (React 18) shopper UI. It talks to the `storefront-api` repository over
HTTP only.

**Status:** Phase 0 (foundation).

## Setup

Requires Node 18.18 or newer and the API running on port 8000.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The home page shows whether the API and database
are reachable.

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | API base URL. The only setting; no keys. |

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
```
