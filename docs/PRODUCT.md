# VizFlow product vision

VizFlow is a trustworthy, local-first financial intelligence dashboard for personal and household use. The initial target is local use on macOS, with potential future directions including homelab self-hosting, Tiller community distribution, commercialization and AI-assisted financial insights.

## Users and problem

The primary users are individuals and households who keep their financial record in Tiller and want a clearer view of cash flow, spending, savings and wealth-building progress. They need understandable reporting without surrendering ownership of the underlying record or relying on opaque corrections made by a visualization tool.

## Experience and capabilities

The intended dashboard experience connects financial facts to decisions: income and spending flow, savings rate, trends, unresolved transactions, household totals and portfolio progress should be visible in one coherent view. Core capabilities include:

- Sankey-style cash-flow visualization by income source, group and category.
- Date-range filtering, period comparisons and transaction inspection.
- Category and account-aware reporting, with unresolved items called out.
- Portfolio summaries, contributions, allocation and account filtering.
- Cached reads for fast repeat visits and explicit synchronization status.
- A demo path based on synthetic data.

The current application implements parts of the cash-flow dashboard, Google Sheets reads, Supabase authentication and caching, sample/demo transactions, and a synthetic portfolio dashboard. Local persistence independent of Supabase, canonical financial classification, reliable synchronization guarantees, and a complete Tiller-backed portfolio history are intended capabilities rather than current guarantees. The [architecture document](ARCHITECTURE.md) records the distinction.

## Trust and data ownership

Tiller is the authoritative financial record. VizFlow may visualize, analyze and recommend corrections, but corrections to source records belong in Tiller. VizFlow must not write to Tiller or Google Sheets and must never present synthetic portfolio information as real historical balances. Users should be able to understand whether a result is cached, freshly synchronized, adjusted, unresolved or synthetic.

## Boundaries and non-goals

VizFlow is not a replacement ledger, bank-of-record, tax filing system, investment custodian or autonomous financial adviser. It does not silently rewrite source transactions, apply individual classification overrides, or manufacture certainty from unresolved data. Transaction splits remain managed by Tiller. Principal allocation for mortgage and installment payments is deferred. Saved reporting views, configurable household ownership perspectives and real Tiller balance-history integration are deferred.

## Future Tiller Health Check

The future Tiller Health Check should identify data-quality issues such as unresolved categories, suspected duplicates, incomplete synchronization and inconsistent mappings, then explain the impact and recommend corrective action in Tiller. It should not directly edit source records or obscure preliminary results.

## Current versus intended

Current behavior is an interactive Next.js dashboard with Supabase Auth/Postgres cache, Google Sheets read access and synthetic portfolio/sample paths. Intended behavior is a local-first product that can operate independently for local development and use while retaining Supabase compatibility, with trustworthy canonical calculations, explicit data-quality states and privacy-preserving onboarding. No future capability in this document should be read as implemented.
