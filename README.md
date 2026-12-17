# Sakan · Web

Frontend for **Sakan**, a Dubai rental platform with natural-language search in English and Arabic.
The backend lives in [property-rental-platform-be](https://github.com/vaseem148/property-rental-platform-be).

![Landing page](docs/screenshots/shot-en.png)

## Features

- **AI search bar**: type "furnished 1BR in Dubai Marina near metro under 120k" (or Arabic) and get filters as editable chips. A badge shows whether Claude or the rules parser answered.
- **Search with map**: filters synced to the URL, list and OpenStreetMap (react-leaflet) with price pins, hover sync, pagination, saved searches.
- **Listing pages**: gallery, rent per cheque breakdown (Dubai rent is paid yearly in 1 to 12 cheques), amenities, nearest metro, location map, book a viewing, message the agent.
- **Tenant**: favourites, saved searches, viewing requests with counter-proposals, real-time chat (Socket.io) with unread badges.
- **Agent dashboard**: listings CRUD with image upload and map pin picking, viewing inbox, views and leads charts (Recharts).
- **Admin**: listing moderation queue, user management, platform stats.
- **Full English/Arabic** with `dir="rtl"`, Arabic-Indic digits, IBM Plex Sans Arabic, Asia/Dubai time zone everywhere.

| Arabic (RTL)                            | Search with map                             |
| --------------------------------------- | ------------------------------------------- |
| ![Arabic](docs/screenshots/shot-ar.png) | ![Search](docs/screenshots/shot-search.png) |

## Stack

Next.js 16 (App Router, Turbopack, React 19) · TypeScript strict · Tailwind CSS v4 · Radix/shadcn-style UI · TanStack Query · next-intl · react-leaflet · Recharts · socket.io-client · Vitest · ESLint + Prettier.

## Quick start

Start the API first (see the backend README; it runs on `:4000` with an embedded database, no setup needed). Then:

```bash
cp .env.example .env.local
pnpm install
pnpm dev            # http://localhost:3000
```

Demo accounts (password `Demo@123`): `tenant@sakan.demo`, `agent@sakan.demo`, `admin@sakan.demo`. The login page has one-click buttons for each.

## Scripts

| Script                         | What it does                               |
| ------------------------------ | ------------------------------------------ |
| `pnpm dev` / `build` / `start` | Next.js                                    |
| `pnpm lint`                    | ESLint (next core-web-vitals + typescript) |
| `pnpm typecheck`               | `next typegen` then `tsc --noEmit`         |
| `pnpm test`                    | Vitest (formatting and URL filter parsing) |
| `pnpm format` / `format:check` | Prettier with the Tailwind plugin          |

## Environment

| Variable                 | Default                 | Purpose                                                  |
| ------------------------ | ----------------------- | -------------------------------------------------------- |
| `API_URL`                | `http://localhost:4000` | Where `/api/*` and `/uploads/*` are proxied. Build time. |
| `NEXT_PUBLIC_SOCKET_URL` | `http://localhost:4000` | Socket.io endpoint for chat.                             |
| `NEXT_PUBLIC_SITE_URL`   | `http://localhost:3000` | Metadata base URL.                                       |

## How it fits together

```mermaid
flowchart LR
  B[Browser] -->|pages| N[Next.js on Vercel]
  B -->|/api/* same origin| N
  N -->|rewrite| A[NestJS API]
  B -->|websocket| A
  A --> D[(Postgres / Neon)]
```

- **Auth**: the access token lives only in memory; the rotating refresh token is an httpOnly cookie. Because the browser calls `/api/*` on the web origin and Next rewrites it to the API, the cookie is first-party. The client refreshes once on a 401 (single-flight, so parallel requests share one refresh) and schedules a refresh before expiry.
- **i18n**: `src/proxy.ts` (Next 16's replacement for middleware) negotiates the locale; `[locale]/layout.tsx` sets `lang` and `dir`. Layouts use logical Tailwind utilities (`ms-`, `pe-`, `start-`) so RTL needs no special cases.
- **Data**: server components fetch public pages (landing, listing detail) for SEO; interactive views use TanStack Query hooks in `src/lib/queries`.

## Project layout

```
src/
  app/[locale]/      routes: search, listings/[id], account, messages, agent, admin, auth
  components/        ui primitives, layout, listings, search, map, chat, charts, agent, admin
  i18n/              routing, navigation, request config
  lib/               api client, auth provider, socket store, query hooks, formatting
messages/            en.json, ar.json
```

## Deploy (Vercel)

1. Import the repo in Vercel (framework preset: Next.js). [`vercel.json`](vercel.json) pins the install and build to pnpm 11.3.0.
2. Set `API_URL` (the deployed API, e.g. on Render or Railway), `NEXT_PUBLIC_SOCKET_URL` (same host) and `NEXT_PUBLIC_SITE_URL`.
3. On the API, set `WEB_ORIGIN` to the Vercel URL so CORS and the socket accept it.

A `Dockerfile` (standalone output) is included for other hosts: `docker build --build-arg API_URL=https://api.example.com -t sakan-web .`

## Talking points

- Why proxying the API through Next keeps the refresh cookie first-party and avoids third-party cookie blocking.
- Handling refresh-token rotation across several tabs (single-flight plus a server grace window).
- RTL done with logical properties instead of a second stylesheet.
- URL as the single source of truth for search filters, so AI results are shareable links.
