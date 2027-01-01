# VizFlow architecture

This is a targeted baseline description, not a comprehensive audit. Claims marked **verified** come from tracked source. Claims marked **reported** are prior investigation findings that still need confirmation. **Approved direction** is the agreed destination; **open** means no decision has been made.

## Verified current implementation

The repository is a Next.js 16.1.1 App Router application using React 19.2.3, TypeScript, Tailwind CSS 4, D3/d3-sankey and Recharts. Supabase provides browser/server clients, authentication and the PostgreSQL cache. Google Sheets API v4 is read through the Supabase session's Google `provider_token`. These dependencies and entry points are visible in `package.json`, `lib/supabase/`, `app/contexts/AuthContext.tsx`, and `lib/googleSheets/supabaseClient.ts`.

Major modules:

- `app/page.tsx`, `app/cash-flow/`, `app/trends/`, `app/transactions/`, `app/portfolio/` — product routes and dashboard composition.
- `app/contexts/AuthContext.tsx` — session discovery, Google sign-in and sign-out. Server routes independently call `supabase.auth.getUser()` before user-scoped operations.
- `app/contexts/DataContext.tsx` — in-memory transaction/category state, cache-first loading, Google Sheets refresh, sync timestamp and stale-after-14-days behavior.
- `app/api/cache-data/route.ts` and `app/api/user-settings/route.ts` — authenticated cache/settings reads and writes. Supabase RLS policies scope rows by `auth.uid()`.
- `lib/googleSheets/supabaseClient.ts` — spreadsheet discovery, values reads and basic Tiller transaction/category parsing.
- `lib/dataProcessing/sankeyTransform.ts` — category filtering and aggregation into D3 Sankey nodes and links.
- `lib/utils/periodComparison.ts`, `lib/utils/portfolioCalculations.ts` and visualization components — period, cash-flow and portfolio calculations.
- `lib/dataProcessing/sampleData.ts` and `portfolioSampleData.ts` — synthetic demo transactions, categories, accounts, balances and contributions. `app/portfolio/page.tsx` currently always generates the sample portfolio path.

### Verification and delivery

The supported local verification commands are `npm test` (the Vitest suite)
and `npm run typecheck` (`tsc --noEmit`), alongside the existing lint and
build commands. The tracked `.github/workflows/ci.yml` workflow runs the test
and typecheck commands on pull requests targeting `main`, pushes to `main`,
and manual dispatches. The workflow uses read-only repository permissions and
does not run a Next.js build; Vercel remains the separate build/deployment
system for that responsibility. Local command results and GitHub-hosted CI
results are distinct; GitHub execution remains pending until this workflow is
published and runs.

### Data flow

```mermaid
flowchart LR
  T[Tiller Google Sheet] --> G[Google Sheets API read]
  G --> P[Parsers]
  P --> D[DataContext in-memory state]
  D --> V[Cash-flow, trends and transaction visualizations]
  D --> C[Cache API]
  C --> S[(Supabase Postgres cache)]
  S --> C
  C --> D
  X[Synthetic demo data] --> D
  P --> A[Application synchronization logic]
  A --> U[Sync timestamp/settings]
  A --> C
```

The cache API currently deletes existing transactions/categories before chunked inserts. Cache GET retrieves transactions and categories with count-backed range pagination. The first page requests an exact eligible-row count; subsequent pages advance by the number of rows actually returned until that verified total is reached. Transactions are ordered by `date DESC, id ASC`, and categories by `id ASC`, so tied dates and repeated reads have deterministic ordering. Each page remains scoped to the authenticated user.

The GET route returns a successful `transactions`/`categories` payload only after both complete reads succeed. Missing first-page count metadata, premature empty pages, duplicate IDs or other non-progress conditions fail the request rather than returning a partial payload. `DataContext.loadFromCache` stages both converted datasets and exposes explicit `loaded`, `empty` or `failed` outcomes: `loaded` requires nonempty transactions, while category-only and fully empty caches are `empty`. It applies cache state only after a complete response, preserves the prior in-memory datasets when retrieval fails, and triggers Google Sheets initialization only for a confirmed successful empty cache.

## Synchronization contract requirements

These are implementation-independent requirements. The approved persistence
direction is recorded in [ADR 0001: immutable cache generations](decisions/0001-immutable-cache-generations.md);
the requirements remain authoritative over its eventual implementation.

The synchronization boundary must distinguish:

1. Source retrieval from application state changes.
2. Candidate validation from durable persistence.
3. Durable persistence from successful synchronization timestamp ownership.
4. In-memory application from durable synchronization success.
5. Failed synchronization from completion with retained unresolved records.
6. Temporary CSV analysis from Tiller-backed synchronization.

A complete candidate must be validated before replacing a successful dataset. Missing or invalid dates, amounts or required columns reject the synchronization. Missing/unknown categories and missing account names retain records as unresolved. Blank spreadsheet rows are ignored, and valid zero-dollar amounts are accepted. Unexpectedly empty results preserve the previous successful dataset and timestamp unless initial setup or an explicit source reset has been confirmed.

On failure, both persistent and in-memory state retain the previous successful dataset and timestamp. A successful timestamp represents durable persistence, not merely source retrieval or React state mutation. A successful result may contain unresolved records, but those records must remain visible and separate from recognized financial totals.

Synchronization requests must prevent stale completions from overwriting newer successful results and must isolate account changes and sign-out. Demo data remains separate from synchronized financial data. CSV imports remain isolated in temporary memory, do not merge with or overwrite the Tiller cache, do not modify the Tiller synchronization timestamp and are not persisted.

### Synchronization outcome decision table

| Outcome | State replacement | Timestamp | User-visible result |
|---|---|---|---|
| Retrieval failed | No | Preserve prior | Failed with diagnosis and recovery option |
| Network interruption after submission | No premature replacement | Preserve prior confirmed timestamp until reconciliation | Uncertain status; reconcile persistent storage before retry or final classification |
| Required column missing | No | Preserve prior | Rejected with missing-column explanation |
| Invalid date or amount | No | Preserve prior | Rejected with record/field diagnosis |
| Unexpectedly empty result | No, unless explicitly confirmed | Preserve prior by default | Empty-result warning and recovery options |
| Confirmed initial setup/reset with no records | Establish empty state | Record according to successful-sync semantics | Explicitly empty source state |
| Valid candidate with unresolved records | Replace only after durable persistence | Update on durable success | Succeeded with unresolved-data notice |
| Valid candidate without unresolved records | Replace only after durable persistence | Update on durable success | Succeeded |
| Temporary CSV analysis | Temporary memory only | Do not change Tiller timestamp | CSV source label and return-to-Tiller action |

### Approved operational behavior

- Successful timestamp reflects durable persistence.
- Previous valid data remains visible after failure with an understandable warning.
- Duplicate manual refresh is disabled during synchronization.
- Stale synchronization attempts cannot overwrite newer successful results.
- Account changes and sign-out isolate financial state and invalidate outstanding requests.
- Demo data remains isolated.
- Explicit cache clearing clears the corresponding in-memory state.
- Stable source identity and duplicate detection remain separate future work.

If a network interruption occurs after synchronization submission, the outcome is uncertain. The application must not classify it as confirmed success or failure prematurely. It retains the previous confirmed display, indicates uncertainty, reconciles against persistent storage before determining the final result, avoids duplicate publication or stale replacement on retry, and uses confirmed persistent state for the successful timestamp.

## Confirmed implementation defects and limitations

- Authentication and authorization are user-scoped through Supabase Auth and RLS; account deletion currently deletes application settings/cache and signs out, but the route does not call a privileged Auth identity deletion API.
- `calculateTotalBalanceAtDate` in `lib/utils/portfolioCalculations.ts` selects the latest balance on or before the requested date independently for each account. The implementation retains each candidate entry's date while comparing historical records; conflicting entries with identical account timestamps remain unspecified.
- `POST` in `app/api/cache-data/route.ts` performs separate delete and insert operations without an encompassing atomic transaction. A partial replacement is therefore possible in the implementation; observed runtime frequency/impact is unverified.
- `saveToCache` in `app/contexts/DataContext.tsx` awaits `fetch('/api/cache-data', { method: 'POST', ... })` but does not inspect the response status. A failed HTTP response can therefore be treated as a completed save by the caller; runtime impact is unverified.
- `loadFromGoogleSheets`, `refreshInBackground` and `refresh` in `app/contexts/DataContext.tsx` update/persist `last_sync_time` before cache persistence is established. The ordering is confirmed; whether users observe an incorrect successful timestamp depends on runtime failure behavior and is unverified.
- `signInWithGoogle` in `app/contexts/AuthContext.tsx` requests `https://www.googleapis.com/auth/drive.readonly` in addition to `spreadsheets.readonly`; the broader scope is confirmed and remains a privacy review item.
- The current transaction type contains date, category, amount, description and account, but no explicit stable source identity. Cache inserts therefore do not demonstrate duplicate prevention.
- Category types in `supabase/schema.sql` are limited to `Income` and `Expense`, while transformation code also checks for `Transfer`; the transfer model is not yet canonical.
- Demo/sample state is local in React, but the normal authenticated startup path is cache-first and then Google Sheets. Independence from Supabase for all demo/local workflows is not established.
- `package.json` has supported `test` and `typecheck` scripts in addition to
  `dev`, `lint`, `build`, `build:extension` and `start`.
- Cache retrieval completeness is verified for a stable dataset by the exact first-page count, range advancement, deterministic ordering and fail-safe progress checks. Concurrent cache replacement can still mix generations because cache writes remain separate delete/insert operations; snapshot consistency is not provided by this retrieval change.

These are source-confirmed implementation conditions. Runtime impact remains explicitly unverified unless stated otherwise.

## Findings requiring confirmation

Prior investigation hypotheses still requiring focused confirmation include: `Math.abs()` may inflate spending when refunds are present; calculations may differ between visualizations; transfer handling may be inconsistent; expense-only Sankey periods may produce invalid graphs; account deletion may leave Auth identities; retention settings may be incompletely enforced; demo initialization may depend on Supabase; calendar dates/timezones may be inconsistent; and runtime/dependency compatibility remains to be checked. These are not presented as confirmed runtime defects here.

## Approved future direction

Introduce local persistence while retaining Supabase compatibility. The product should be able to develop and operate locally without making Supabase the only persistence path, while existing Supabase users and integrations remain supported during migration. No local database, migration strategy or replacement architecture has been selected.

## Open architectural decisions

- Which local persistence technology and synchronization/conflict model to use.
- The stable transaction identity and duplicate-detection key across Tiller imports.
- How to provide snapshot consistency across concurrent cache replacement generations.
- The canonical transfer/refund/unresolved data model and shared calculation service boundary.
- How to enforce retention independently from reporting history.
- The least-privilege Google OAuth scope and account-deletion contract.
- How real Tiller portfolio balances will be sourced and how timezone/calendar rules will be represented.

Immutable generations with atomic promotion are the approved architecture
direction. Production implementation remains future work and must satisfy the
requirements above, including cross-process reader protection, bounded
retention, durable stale-writer protection and Auth/RLS verification.
