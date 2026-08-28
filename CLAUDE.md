# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Build status

Following the plan at `~/.claude/plans/c-users-a1o1t-downloads-prd-ecommerce-m-abundant-rabin.md`
(full-stack Thai e-commerce MVP + AI product assistant, per `~/Downloads/prd-ecommerce-mvp.md`).

All five MVP phases are **done & committed**: Phase 0 (infra/tooling), Phase 1
(Auth.js credentials auth), Phase 2 (storefront browse/search/filter, client cart,
admin product + category CRUD, MinIO image upload) + the `/` landing page, Phase 3
(checkout + stock-decrementing order transaction, `/orders` history, admin order
workflow, sales dashboard), Phase 4 (RAG chat widget: `contains`-scan retrieval,
rate-limited `/api/chat` streaming route, mock provider + OpenWebUI path), and
Phase 5 (multi-stage `Dockerfile` + `.dockerignore`, `docker compose --profile app`,
env-configurable image host, `directUrl` for Neon, README deploy + swap notes).

Post-MVP wiring (all env-only, see README): local Postgres → Neon, MinIO → Garage,
mock AI → OpenWebUI. Follow-ups noted in review: pagination on `getAdminOrders`.
- Work phase by phase; stop for review at each phase boundary.

## Commands

```bash
docker compose up -d      # Postgres + MinIO (needed before dev/seed)
npm run db:migrate        # apply Prisma migrations (prisma migrate dev)
npm run db:seed           # 4 categories, 20 Thai products, 2 users
npm run dev               # Next dev server (Turbopack); autoPort — not fixed to 3000
npm run build             # production build
npm run typecheck         # tsc --noEmit
npm run lint              # eslint (flat config)
npm test                  # vitest run (unit)
npm run test:e2e          # playwright
npm run eval:chat         # chat accuracy over fixture Q&A (needs `npm run dev` running)
npm run db:studio         # Prisma Studio
docker compose --profile app up --build   # build + run the standalone image (migrate + app) locally
```

- Seed logins: `admin@example.com` / `customer@example.com`, password `password123`.
- `next dev` rewrites the managed block in `AGENTS.md` — commit that with your work, don't revert it.
- After adding/removing routes, stale `.next/dev/types` can break `typecheck`; `rm -rf .next/dev .next/types && npx next typegen` fixes it.

## Architecture

Next.js **16.3.3** (App Router), React 19.2, Tailwind v4, TypeScript strict. Path alias `@/*` → `src/*`.

- **Next 16 specifics:** `params`/`searchParams`/`cookies()` are async; middleware is `proxy.ts` (Node runtime); route handlers uncached by default; `revalidatePath`/`revalidateTag` after mutations. `cacheComponents` is **not** enabled. Consult `node_modules/next/dist/docs/` before framework work.
- **DB:** Prisma 6 + Postgres. Schema in `prisma/schema.prisma`; HMR-safe client in `src/lib/prisma.ts`. Local Postgres now → Neon later via `DATABASE_URL` only (add `@prisma/adapter-neon` in `prisma.ts` at that point).
- **Auth:** Auth.js v5 (`next-auth@beta`), Credentials + bcrypt, JWT sessions, `role` on the token. Split config: `src/auth.config.ts` (edge-safe) + `src/auth.ts` (Node). `proxy.ts` gates `/admin`, `/checkout`, `/orders`. Server-side re-checks via `src/lib/dal.ts` (`requireUser` / `requireAdmin`, React `cache`).
- **Data access:** all reads go through `src/lib/dal.ts` (`server-only`, cached) returning DTOs from `src/lib/dto.ts` (Prisma `Decimal` → `number` before crossing to Client Components). Pure query builders in `src/lib/product-query.ts` (unit-tested). Mutations are server actions in `src/lib/actions/*` — always `requireAdmin()` + Zod (`src/lib/validations/*`) inside each.
- **Storefront:** route group `src/app/(storefront)/`. `/` = landing page, `/products` = list (URL-driven search `?q=` / `?category=` / `?sort=` / `?page=`), `/products/[id]` = detail, `/cart`, `/checkout` + `/checkout/success/[orderId]`, `/orders` + `/orders/[id]` (own orders).
- **Cart:** client-only. Pure reducer `src/lib/cart.ts`; `CartProvider` (`src/components/storefront/cart-provider.tsx`) persists to `localStorage`, SSR-safe via `useSyncExternalStore`. Becomes an `Order` at checkout — no cart tables.
- **Orders:** `createOrder` (`src/lib/actions/order.ts`) — the checkout form calls it with `{shipping, items:[{productId,quantity}]}`; it re-reads prices/stock in a `prisma.$transaction`, decrements stock with a `gte` guard, snapshots prices onto `OrderItem`s. Pure pieces: `src/lib/order-pricing.ts` (`priceOrder`, throws `CheckoutError`) + `src/lib/order-status.ts` (`canTransition`, labels, badges) — both unit-tested. `POST/GET /api/orders`, `GET /api/orders/[id]`, `PUT /api/admin/orders/[id]` mirror the actions.
- **Admin:** `src/app/admin/` (role-gated layout). Product + category CRUD, order list + `OrderStatusSelect` (`updateOrderStatus` guards transitions), and the `/admin` dashboard (revenue / order counts / low-stock via Prisma aggregates in `getDashboardStats`).
- **Storage:** `src/lib/storage.ts` is the only S3-aware module. `POST /api/uploads` (admin) issues a presigned PUT to MinIO; browser uploads directly. MinIO → Garage later via `S3_*` env only.
- **AI chat:** `chat-widget.tsx` uses `useChat` (`DefaultChatTransport` → `POST /api/chat`). The route per-IP rate-limits (`src/lib/rate-limit.ts`), Zod-validates the body, runs `retrieveProducts` (`src/lib/ai/retrieval.ts` = DB query + pure `src/lib/ai/retrieval-rank.ts`), then: `AI_PROVIDER=mock` (default) streams `buildMockAnswer` deterministically; `openwebui` calls `streamText` against `@ai-sdk/openai-compatible`, with an `onError` fallback (shared strings in `src/lib/ai/copy.ts`) so a provider failure never 500s. Retrieval tokenises on spaces — keep the product noun its own word (Thai isn't word-segmented). Pure bits + the route are unit-tested; `npm run eval:chat` scores a fixture Q&A set against a running server.
- **UI:** small primitives in `src/components/ui/` (`Button` + `buttonClasses` for link-as-button). Thai copy throughout. Prices via `formatBaht` in `src/lib/utils.ts`.

## Landing page design

`design/*.dc.html` + `canvas.json` are the source for the published design canvas
(Direction A, the chosen direction). The seeded `design/ai-commerce-landing.html` is
gitignored (large generated payload) — reseed with the `design` skill helper.
