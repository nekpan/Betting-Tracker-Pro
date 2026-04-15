# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: Clerk (`@clerk/express` server, `@clerk/react` client)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Auth Architecture

- Clerk proxy mounted at `/__clerk` in `app.ts` before body parsers
- `requireAuth` middleware in `artifacts/api-server/src/middlewares/requireAuth.ts` — extracts `userId` from Clerk session
- All `/api/bets` and `/api/reports` routes are protected and scoped to the authenticated user
- `/api/leagues` and `/api/teams/search` remain public (shared reference data)
- `bets.user_id` column stores the Clerk user ID — all queries filter by it
- Frontend: `ClerkProvider` wraps the app in `App.tsx`; `Landing` page shown to signed-out users; all app routes protected via `ProtectedRoute`
- User profile + sign-out button shown at the bottom of the sidebar

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
