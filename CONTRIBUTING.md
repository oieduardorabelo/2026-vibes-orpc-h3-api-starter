# Contributing

## Setup

```bash
pnpm install
pnpm check
```

## Workflow

1. Create a branch.
2. Make small, focused changes.
3. Run checks before pushing:

```bash
pnpm check
```

## Code Style

- Use Biome formatting/linting.
- Keep TypeScript strict and type-safe.
- Keep API contracts in `apps/api/src/rpc/*` validated with Zod.

## Testing

```bash
pnpm test
```

## Database

- Schema: `apps/api/src/db/schema.ts`
- Migrations: `apps/api/drizzle/*`
- Generate migration after schema changes:

```bash
pnpm --filter @orpc-h3-api-starter/api db:generate
```
