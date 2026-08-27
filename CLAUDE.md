# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — start the dev server (http://localhost:3000). Running `next dev` also regenerates the agent-rules block in `AGENTS.md`; commit that change with your work rather than reverting it.
- `npm run build` — production build.
- `npm run start` — serve the production build.
- `npm run lint` — ESLint (flat config, `eslint-config-next` core-web-vitals + typescript).

There is no test runner configured.

## Architecture

Bare `create-next-app` scaffold. Next.js **16.3.3** (App Router), React **19.2.8**, Tailwind CSS **v4**, TypeScript strict mode.

- **App code lives in `src/app/`.** Path alias `@/*` → `src/*`.
- **App Router only** — `src/app/layout.tsx` is the root layout, `src/app/page.tsx` the home route. No `pages/` directory.
- **Tailwind v4** — configured entirely through `src/app/globals.css` (`@import "tailwindcss"`) and `postcss.config.mjs`. There is no `tailwind.config.*` file.
- **Fonts** — Geist / Geist Mono loaded via `next/font/google` in the root layout, exposed as CSS variables `--font-geist-sans` / `--font-geist-mono`.
- **Generated global types** — the root layout uses `LayoutProps<"/">`, a type Next 16 generates per-route. Route/props helper types like this are ambient; do not import them. Regenerated on `next dev` / `next build`.

Because this Next.js major has breaking changes from older versions, consult `node_modules/next/dist/docs/` (`01-app`, `03-architecture`) before writing framework code, as `AGENTS.md` instructs.
