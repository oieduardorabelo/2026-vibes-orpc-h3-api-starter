# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies (from root)
pnpm install

# Lint & format check
pnpm check

# Auto-fix lint & formatting
pnpm fix

# Run the API dev server (from apps/api)
pnpm --filter @orpc-h3-api-starter/api dev

# Database commands (from apps/api)
pnpm --filter @orpc-h3-api-starter/api db:generate   # generate migration from schema changes
pnpm --filter @orpc-h3-api-starter/api db:migrate    # apply migrations
pnpm --filter @orpc-h3-api-starter/api db:studio     # open Drizzle Studio
```

## Architecture

pnpm workspace monorepo. All projects live under `apps/*`.

### apps/api — H3 + oRPC + Drizzle + SQLite

TypeScript executed directly via Node's `--experimental-strip-types --experimental-transform-types`. All local imports use `.ts` extensions (not `.js`). ESM throughout.

**Runtime stack:** H3 v2 (HTTP), oRPC (type-safe RPC), Drizzle ORM (database), better-sqlite3 (SQLite), Zod 4 (validation).

**Key paths:**
- `src/server.ts` — H3 app entrypoint. Mounts two handlers: `RPCHandler` at `/rpc/**` (binary RPC) and `OpenAPIHandler` at `/**` (Swagger UI at `/`, spec at `/spec.json`). `/health` endpoint between them.
- `src/rpc/router.ts` — Root oRPC router. Exports `AppRouter` type (the single contract for client type safety).
- `src/rpc/posts.ts` — Example CRUD procedures. Pattern: define Zod schemas, create procedures from `os.$context<Context>()`, chain `.errors()` for procedures that need typed errors, export as sub-router.
- `src/rpc/context.ts` — Per-request context factory. Procedures access db via `context.db`, not global imports (testability).
- `src/db/schema.ts` — Drizzle table definitions. Source of truth for DB types.
- `src/db/index.ts` — Drizzle client init. Runs `migrate()` automatically on startup.
- `src/client.ts` — Type-safe oRPC client. **Must never import server-side code** — only `type` import of `AppRouter`.

**oRPC patterns:**
- Use `os.$context<Context>()` to create a typed procedure builder (not `os.context()`).
- Chain `.errors({ NAME: { status, message } })` before `.input()` to enable typed `errors` in handlers.
- better-sqlite3 is synchronous — use `.all()` after `.returning()` on insert/update/delete.

## Formatting

Biome v2 handles formatting and linting. Config at root `biome.json`: tabs, double quotes, recommended rules, auto-sorted imports. The `drizzle/` folders (generated migrations) are excluded.
