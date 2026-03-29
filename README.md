# oRPC H3 API Starter

Type-safe API starter built with H3, oRPC, Drizzle, and SQLite.

## Stack

- Node.js 24+
- pnpm 10
- H3 v2
- oRPC
- Drizzle ORM + better-sqlite3
- Zod
- Vitest
- Biome

## Quick Start

```bash
pnpm install
pnpm dev
```

Server runs on `http://localhost:3000`.

## Endpoints

- `GET /` - API docs (OpenAPI reference UI)
- `GET /spec.json` - generated OpenAPI spec
- `GET /health` - health check
- `POST /rpc/*` - oRPC endpoints

## Workspace Commands

```bash
pnpm dev         # run API server
pnpm test        # run tests
pnpm typecheck   # typecheck all packages
pnpm lint        # biome check
pnpm lint:fix    # biome auto-fix
pnpm check       # lint + typecheck + test
```

## API Package Commands

```bash
pnpm --filter @orpc-h3-api-starter/api dev
pnpm --filter @orpc-h3-api-starter/api db:generate
pnpm --filter @orpc-h3-api-starter/api db:migrate
pnpm --filter @orpc-h3-api-starter/api db:studio
```

## Project Structure

```text
apps/
  api/
    src/
      db/
      rpc/
      __tests__/
```

## Notes

- SQLite database file is local (`apps/api/sqlite.db`) and ignored by git.
- Migrations run automatically at startup (`apps/api/src/db/index.ts`).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).
