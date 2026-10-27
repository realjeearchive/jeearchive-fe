# JEEArchive Frontend

The web frontend for [JEEArchive](https://jeearchive.com), a free JEE Main & Advanced mock-test
platform: chapter-wise previous-year questions, full mock tests with an NTA-style exam interface,
and performance analytics. This repo is the Next.js app; the backend API lives in a separate repo.

## Tech stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript** (strict mode)
- **Zustand** for client state (15 stores; `persist` for auth/user)
- **CSS Modules** for most components, **Tailwind v4** for a few marketing/auth pages
- **Nivo** for charts, **framer-motion** for animation, **KaTeX** for math rendering
- **Vitest** + Testing Library for unit tests, **Playwright** for E2E
- Deployed to **Cloudflare Workers** via `@opennextjs/cloudflare` + `wrangler`

## Prerequisites

- Node 22
- npm (the repo uses `package-lock.json`)

## Setup

```bash
npm install
cp .env.example .env.local
# fill in the values in .env.local (see the comments in .env.example)
npm run dev
```

The dev server runs at `http://localhost:3000`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build (`next build`) |
| `npm run start` | Serve a production build locally |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm test` | Run the Vitest unit suite once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:e2e` | Run Playwright E2E tests (builds and starts the app on :3123 first) |
| `npm run size` | Bundle-size budget check (250 KB gzip/chunk, 700 KB gzip total) against the last `build` |
| `npm run preview` | Build for Cloudflare and preview it locally with `wrangler` |
| `npm run deploy` | Build for Cloudflare and deploy with `wrangler` |
| `npm run cf-typegen` | Regenerate `cloudflare-env.d.ts` from `wrangler.jsonc` (see Troubleshooting) |

## Folder structure

```
src/
  app/        Next.js App Router pages, grouped by route group:
                (auth) - login/signup/forgot-reset-password/verify-email
                (dashboard) - dashboard, analytics, bookmarks, profile, settings, chapter-wise, leaderboards
                (exam) - the test-attempt flow (full mock tests)
                plus top-level static pages (about-us, contact-us, privacy-policy, terms-of-service)
  components/ UI components, organized by feature area (auth, dashboard, testPlayer, analytics, ui, ...)
  features/   Business logic per domain: API calls, data transformers, hooks (tests, questions,
              analytics, dashboard, solutions, bookmarks, ...)
  store/      Zustand stores (auth, user, test engine state, analytics, bookmarks, ...)
  lib/        Cross-cutting utilities: the typed API client, decrypt, cache, safeRedirect
  theme/      Shared chart theme config (Nivo)
  config/     Static config (contact links, chapter taxonomy)
```

## Auth flow

- The backend issues a short-lived **JWT access token** (kept in memory only, not persisted) and a
  **refresh token in an httpOnly cookie**. The frontend's API client (`src/lib/api/client.ts`)
  attaches the access token, and on a 401/403 does a single-flight refresh-and-retry.
- Because the backend is on a different origin than the frontend, that refresh cookie isn't visible
  to Next.js middleware. The frontend sets its own lightweight `ja_session` cookie (from its own
  origin) purely as a hint so **edge middleware** (`src/middleware.ts`) can redirect logged-out
  visitors away from protected routes (`/dashboard`, `/analytics`, `/profile`, etc.) before any JS
  runs, without being able to read the real refresh cookie.
- `ProtectedGate` (`src/components/auth/ProtectedGate.tsx`) is the client-side counterpart: it gates
  rendering inside protected layouts and handles the case where middleware's cookie hint and the
  actual auth state disagree.

## Test engine notes

The test-attempt engine (`src/features/tests/testEngineStore.ts`) is a Zustand store with:

- **Autosave**: answers sync to the backend roughly every 2 minutes while a test is in progress
  (via the store's own timer, not a React effect), plus a flush on tab-hide/pagehide so answers
  aren't lost if the tab is closed mid-test.
- **Local restore**: every change is also written to `localStorage` (throttled to once per 5s) so
  reloading mid-test restores in-progress answers from local storage first, then reconciles with
  whatever the backend has, keeping whichever state is newer.
- **In-flight safety**: if a sync is in progress when a new answer comes in, that answer isn't lost
  - it's queued and included in the next sync, and failed syncs put their questions back in the
    queue instead of silently dropping them.

## Deploying to Cloudflare

```bash
npm run preview   # build + local Cloudflare Workers preview
npm run deploy    # build + deploy
```

This project deploys as a Cloudflare Worker (not Vercel), via `@opennextjs/cloudflare`. Set the
`NEXT_PUBLIC_*` variables from `.env.example` as Cloudflare environment variables/secrets before
deploying. CI (`.github/workflows/ci.yml`) runs `npx opennextjs-cloudflare build` on every PR to
catch build breakage early; it needs those same variables added as GitHub repository secrets.

## Troubleshooting

- **`npm run lint` runs out of memory** - make sure you're not accidentally linting build output;
  `.next/` and `.open-next/` must stay out of ESLint's scope (already configured in `eslint.config.mjs`).
- **Typecheck/build suddenly breaks with `'data' is of type 'unknown'` errors in files that touch
  `fetch(...).json()`, right after running `npm run cf-typegen`** - the generated
  `cloudflare-env.d.ts` pulls in `@cloudflare/workers-types`' stricter `Response.json(): Promise<unknown>`,
  which shadows the DOM lib's typing project-wide. The file is gitignored and not needed for local
  dev or CI; delete it (`rm cloudflare-env.d.ts`) if this happens.
- **A protected page briefly flashes before redirecting to `/login`** - that's `ProtectedGate`
  catching a case the edge middleware's `ja_session` cookie hint didn't; check that cookie is being
  set/cleared correctly in `src/store/authStore.ts`.
- **Local progress not restoring after a reload mid-test** - check `localStorage` for a
  `test_progress_<testId>` key; the test engine only restores from it when its `timeLeftSeconds` is
  less than (i.e. newer than) what the backend session reports.
