# VizFlow engineering instructions

VizFlow (`fi-view`) is a local-first financial intelligence dashboard for personal and household use. Read the product, architecture, financial-domain and delivery context before making material changes:

- [Product vision](docs/PRODUCT.md)
- [Current and planned architecture](docs/ARCHITECTURE.md)
- [Canonical financial rules](docs/FINANCIAL_RULES.md)
- [Delivery roadmap](docs/ROADMAP.md)

## Repository map

- `app/` — Next.js App Router pages, API routes, contexts and UI components.
- `lib/dataProcessing/` — CSV/Google Sheets parsing, sample data and Sankey transformation.
- `lib/utils/` — date, period, formatting and portfolio calculations.
- `lib/googleSheets/` — Google Sheets reads using the Supabase OAuth provider token.
- `lib/supabase/` and `supabase/` — Supabase clients, schema and migrations.
- `public/` and `scripts/` — static assets and extension/build helpers.

Important entry points include `app/page.tsx`, `app/cash-flow/page.tsx`, `app/portfolio/page.tsx`, `app/contexts/DataContext.tsx`, `app/api/cache-data/route.ts`, and `lib/dataProcessing/sankeyTransform.ts`.

## Commands and verification

The repository currently defines:

```bash
npm run dev
npm run lint
npm run build
npm run build:extension
npm test
npm run typecheck
npm run start
```

`npm test` runs the Vitest unit-test suite once and `npm run typecheck` runs
TypeScript with `tsc --noEmit`. The `.github/workflows/ci.yml` workflow runs
those two checks on pull requests targeting `main`, pushes to `main`, and
manual dispatches. Its checks are intentionally separate from Vercel's
Next.js build/deployment checks; CI does not duplicate the Next.js build.
Commands verified locally should be described as local verification. A
GitHub-hosted result is pending until the workflow has run on GitHub. Use
targeted static inspection for documentation-only work. For financial
calculations or synchronization changes, add or update regression tests,
covering edge cases and preserving prior valid data on failure. Critical
browser journeys should be verified with Playwright once browser-test
infrastructure exists.

## Local Supabase integration tests

Issue #10 provides a synthetic-only Supabase stack under `integration/` using
project-scoped Docker Compose, pinned ARM64-compatible images, a unique project
ID, a dedicated Docker network, and localhost-only published ports. The harness
rejects non-local API endpoints and never reads application environment files.

Run `npm run test:integration:safety` before
`npm run supabase:integration:start`, then
`npm run supabase:integration:reset`,
`npm run test:integration:supabase`, then
`npm run supabase:integration:stop`. Use
`npm run supabase:integration:remove` only to remove this dedicated test
project and its data volume. The integration command runs pgTAP and
authenticated `supabase-js` tests with two disposable users and an anonymous
client, separately from `npm test`, typecheck, CI, and Vercel.

The reset command derives the test migration from `supabase/schema.sql` and
all tracked migrations. Future schema changes enter this environment by
changing those source files and regenerating/resetting; production schema and
migrations are not modified by the test harness. Do not connect the harness to
hosted Supabase.

## Data, privacy and scope

Tiller is the authoritative financial record. VizFlow is read-only with respect to Tiller and Google Sheets: it visualizes, analyzes and recommends corrections; it must not write to either source or request write permissions. VizFlow may persist its own approved cache, reporting preferences, category mappings and exclusions.

Do not access real financial accounts, credentials, environment-file contents, personal financial exports or external financial services without explicit user authorization. Synthetic data is required for routine development and verification. Never include secrets, real financial records or unauthorized external-service data in code, documentation, logs or tests.

Preserve unrelated user work and keep each change narrowly scoped. Keep documentation synchronized with material product, architecture or financial-policy changes. Get explicit approval before remote publication, merging, production deployment, significant architecture, security/privacy or recurring-cost decisions. Do not assume personal Codex skills are installed.
