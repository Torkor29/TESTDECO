# TestDeco Monorepo

Outil pro mono-utilisateur pour décoratrice événementielle.

## Stack
- pnpm workspaces + TypeScript
- Web: Next.js App Router + Tailwind + lucide-react
- API: Fastify
- ORM: Prisma + PostgreSQL
- Jobs: BullMQ + Redis
- Scraping: Playwright + Cheerio + JSON-LD + OpenGraph

## Setup
```bash
cp .env.example .env
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

## Docker
```bash
docker compose up --build
```

## Endpoints
API base: `/api`
- health, items, tags, packs, sources, discovery, jobs (voir `apps/api/src/app.ts`).

## Discovery providers
- `ProviderSeed` ON
- `ProviderPublicDirectories` ON (implémentable via worker discovery enrichi)
- `ProviderSearchHtml` OFF par défaut. Activer avec `DISCOVERY_SEARCH_PROVIDER`.

⚠️ Le provider Search HTML peut enfreindre les CGU des moteurs selon l'usage. Limiter agressivement la fréquence et respecter robots/conditions d’utilisation.

## Seeds
- `prisma/seed.ts` crée 10 tags, 5 sources, 20 items, 2 packs.
- `prisma/seedSources.json` alimente la découverte.

## Pages Web
- `/catalog`, `/catalog/new`, `/catalog/item/[id]`
- `/packs`, `/packs/[id]`
- `/sources`
- `/jobs`

## Notes
- Pas d’auth (single workspace).
- Anti-duplication items via `url` unique et `uniqueKey` hash.
