# ShopStream Storefront UI

Next.js 14 (React 18), TypeScript and Tailwind CSS. It talks to
[storefront-api](https://github.com/deepz2002/storefront-api) over HTTP only.

Full project documentation (phases, API reference, design, demo):
[DOCUMENTATION.md](https://github.com/deepz2002/storefront-api/blob/main/DOCUMENTATION.md).

| Search | How did this match? |
|---|---|
| ![Search results](docs/screenshots/search.png) | ![Explanation window](docs/screenshots/explain.png) |
| **Home** | **Related items** |
| ![Home page](docs/screenshots/home.png) | ![Related items](docs/screenshots/related.png) |

## Setup

Requires Node 18.18 or newer and the
[API](https://github.com/deepz2002/storefront-api#setup) running on port 8000.

```bash
git clone https://github.com/deepz2002/storefront-ui.git
cd storefront-ui
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | API base URL |
| `NEXT_PUBLIC_USE_MOCKS` | `false` | `true` runs on sample data with no API. Search for something containing "offline" to see keyword mode |

Restart the dev server after changing either.

## Pages

| Page | What it does |
|---|---|
| `/` | Search hero, example queries, product grid by category |
| `/search?q=` | Results with match scores, mode badge, weak and no-match states, "How did this match?" |
| `/products/[id]` | Detail, quantity, similar and complementary items |
| `/cart` | Cart and checkout by email |
| `/orders` | Find an order, or list the orders for an email |
| `/orders/[orderNumber]` | Confirmation and order detail |

The cart is saved in the browser. The lookup email stays in session storage, never
in a page URL. Each checkout sends an `Idempotency-Key`, reused until the cart or
email changes, so a retry cannot order twice.

"How did this match?" appears for semantic and hybrid results. For hybrid it
first shows how each combined score is built from meaning and keywords. It also
shows a 2D map, a score ranking, the cosine calculation and a glimpse of the
vectors.

The results page has a **Hybrid search** switch. Until it is used, the API's
default applies; after that the choice is remembered in the browser and sent with
each search. It is unavailable in keyword mode.

Orders are looked up by order number and email.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Can't reach the API" | Start the API; check `NEXT_PUBLIC_API_URL` and the API's `CORS_ORIGINS` |
| Unstyled page after an update | `npm install`, then restart `npm run dev` |
| "Keyword mode" badge | The API has no working `GEMINI_API_KEY` |

## Design

Colours are CSS variables in `app/globals.css`; Tailwind's default palette is
replaced, so only theme colours exist. The `*-ink` shades are darker versions
used for text and buttons so that contrast meets WCAG AA. Motion is short and is
reduced when the system asks for it.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3000 |
| `npm run build` | Production build, including type check |
| `npm run typecheck` | Type check only |
| `npm run gen:api` | Regenerate `lib/api-types.ts` from the running API |

Run `gen:api` after any API change. A broken contract then shows up as a type error.
The build downloads the two fonts from Google Fonts.

## Layout

```
app/          pages (they fetch data)
components/   presentational components (they render it); explain/ holds the explainer
lib/api.ts    the only place that calls fetch
lib/mocks.ts  sample backend
lib/checkout.ts  one idempotency key per checkout
lib/hybrid.ts    the remembered hybrid choice
lib/cart.tsx  cart state (React context + localStorage)
```
