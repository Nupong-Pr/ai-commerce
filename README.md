# AI Commerce

Full-stack Thai e-commerce MVP with an AI product assistant.

- **Storefront** — browse / search / filter, client cart, checkout, order history
- **Admin** — product & category CRUD, order management, sales dashboard
- **AI chat** — RAG assistant grounded in real product data (mock provider locally, OpenWebUI in prod)

**Stack:** Next.js 16 (App Router) · React 19 · Prisma 6 + Postgres · Auth.js v5 (credentials) · Tailwind v4 · S3-compatible storage · Vercel AI SDK. See [CLAUDE.md](./CLAUDE.md) for the architecture.

## Local development

Requires Node 22+ and Docker.

```bash
cp .env.example .env      # local defaults, already match docker-compose
docker compose up -d      # Postgres + MinIO
npm install
npm run db:migrate        # apply Prisma migrations
npm run db:seed           # 4 categories, 20 products, 2 users
npm run dev               # http://localhost:3000 (auto-port)
```

Seed logins: `admin@example.com` / `customer@example.com`, password `password123`.
MinIO console: http://localhost:9001 (`minioadmin` / `minioadmin`).

### Checks

```bash
npm run typecheck
npm run lint
npm test            # vitest (unit)
npm run test:e2e    # playwright (needs a seeded DB)
npm run eval:chat   # chat accuracy over a fixture Q&A set (needs `npm run dev`)
npm run build       # production build
```

## Running the production image locally

```bash
docker compose --profile app up --build
```

This builds the standalone image (`Dockerfile`), runs `prisma migrate deploy`
(the `migrate` service), then starts the app on port 3000 against the same
compose Postgres/MinIO. `docker compose up -d` on its own still starts only the
dev infra.

## Deploy (Dokploy / any Docker host)

Build from `Dockerfile` (target `runner`). Run `prisma migrate deploy` once per
release before the new container serves traffic — the `migrator` stage exists
for exactly this. Required env: everything in `.env.example` with real secrets
(including `DIRECT_DATABASE_URL` — Prisma needs it wherever migrations run).

The runner image ships a `HEALTHCHECK` hitting `GET /api/health` (liveness only,
no DB touch); point the platform's health probe at the same path.

### Swapping the managed services

Each is an **env-only** change (no code, except the one Prisma adapter line):

| From (local) | To (prod) | What to change |
|---|---|---|
| Docker Postgres | **Neon** | `DATABASE_URL` = pooled `-pooler` URL, `DIRECT_DATABASE_URL` = direct URL. Add `@prisma/adapter-neon` + `@neondatabase/serverless` and pass a `PrismaNeon` adapter in `src/lib/prisma.ts` (a comment there marks the spot). |
| MinIO | **Garage** | `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET`, `S3_PUBLIC_URL`. Keep `S3_FORCE_PATH_STYLE=true`. The public host is picked up by `next.config.ts` automatically. |
| Mock AI | **OpenWebUI** | `AI_PROVIDER=openwebui`, `OPENWEBUI_API_URL`, `OPENWEBUI_API_KEY`, `AI_MODEL`. A provider outage degrades to a fallback message — it never 500s the page. |

Also for production: generate fresh `AUTH_SECRET` and `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`
(`openssl rand -base64 32`), keep the encryption key **identical across all instances**,
and set `AUTH_TRUST_HOST=true` behind the proxy.
