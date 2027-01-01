# VizFlow roadmap

Milestone 0 is active. The sequence is outcome-oriented; dates, issue numbers and PR numbers are intentionally not assigned.

## 0. Engineering foundation and regression protection — active

Objective: make product intent, architecture and financial policy durable enough for safe iteration.

Deliverables: repository instructions, product/architecture/financial-rule documentation, a test foundation and regression cases for high-risk calculations and synchronization.

Completion: future contributors can find the canonical rules; the first financial and sync regressions run in automation; unresolved risks have owners or explicit open decisions.

Dependencies/deferred decisions: choose the test runner; no runtime behavior changes are part of this milestone's documentation slice.

Initial planned PR sequence:

1. Repository instructions and documentation.
2. Automated regression testing and portfolio historical balance selection correction.
3. Verify cached transaction completeness and correct confirmed retrieval limitations.

## 1. Financial correctness

Objective: make every dashboard calculation follow the canonical rules.

Deliverables: shared calculation semantics for income, expenses, refunds, transfers, unresolved items, savings rates, debt payments, zero-income periods and period comparisons; correct portfolio historical selection.

Completion: synthetic regression cases pass across visualizations and negative/zero/refund/transfer scenarios produce consistent labeled results.

Dependencies/deferred decisions: transaction identity, transfer mappings and the exact unresolved classification contract must be defined.

## 2. Data integrity, synchronization and privacy

Objective: make imports trustworthy, observable and least-privilege.

Deliverables: identity-aware duplicate detection, complete/paginated retrieval, non-destructive failed refreshes, atomic or recoverable cache replacement, enforced retention, sync status, account-deletion behavior and OAuth-scope review.

Completion: a failed or partial sync preserves the last valid dataset; completeness and timestamps are testable; privacy behavior is documented and verified.

Dependencies/deferred decisions: source identity fields, cache transaction strategy, retention semantics and Supabase Auth deletion permissions.

### M0.5a — Synchronization contract

The synchronization contract is the canonical policy for candidate validation, durable persistence, timestamps, failed synchronization, unresolved records and temporary CSV analysis. It preserves FR-01 through FR-17 and does not select a database replacement architecture.

Completion criteria:

- Unexpectedly empty results preserve prior successful data and timestamps unless initial setup or an explicitly confirmed reset applies.
- Required-field failures reject synchronization without silently discarding malformed financial records.
- Unresolved categories and accounts remain visible and separate from recognized totals.
- CSV imports are isolated, labeled, non-persistent and independent of the Tiller cache and timestamp.
- Current behavior and approved intended behavior are clearly distinguished.

Approved operational behavior includes durable-success timestamps, visible failure preservation, duplicate-refresh prevention, stale-request protection, account/sign-out isolation, isolated demo and CSV data, cache-clear state invalidation and uncertain-outcome reconciliation. Stable source identity and duplicate detection remain future implementation work.

ADR 0001 accepts immutable cache generations with atomic promotion as the
production persistence direction. The experimental adapters remain reference
evidence only; production work must verify Supabase Auth/RLS, transport
limits, cross-process reader protection, stale-writer enforcement, retention
and migration safety.

### M0.5c — Durable persistence

The four issues below establish the durable generation-backed cache boundary.
Issues 3 and 4 may proceed in parallel once their shared schema, contracts and
synthetic test fixtures are stable. Generation-based production writes must not
activate until compatible reads, migration safety and rollback requirements
are verified.

1. **M0.5c.1 — Establish isolated local Supabase integration testing**
   **Objective:** provide repeatable synthetic integration coverage for the
   persistence boundary. **Dependencies:** M0.5a, the existing schema and ADR
   0001. **Scope:** isolated local test configuration, synthetic fixtures,
   Auth/RLS identities and failure-injection seams. **Exclusions:** real
   financial data, production migrations, committed Docker orchestration and
   runtime behavior changes. **Acceptance:** tests run in isolation, prove
   user separation and fail deterministically without credentials or real
   data. **Test expectations:** Auth/RLS, category uniqueness, row isolation
   and rollback fixtures. **Migration and rollback:** none; test-only setup is
   removable without affecting runtime. **Remaining decisions:** choose the
   supported local Supabase test mechanism and CI boundary.

2. **M0.5c.2 — Introduce additive generation schema, migration and RLS**
   **Objective:** add user-scoped generations, active-generation metadata and
   durable operation records without destructive cutover. **Dependencies:**
   M0.5c.1, ADR 0001 and existing category uniqueness constraints. **Scope:**
   additive schema, migration/backfill design, RLS policies and compatibility
   contract for existing cache data. **Exclusions:** activating generation
   writes, source transaction duplicate detection, retention-duration choice
   and UX changes. **Acceptance:** user isolation and category constraints
   remain enforced; the latest confirmed legacy dataset and timestamp can be
   represented; cutover verification can detect stale fallback. **Test
   expectations:** upgrade/rollback, Auth/RLS, uniqueness, legacy
   representation and unauthorized generation access. **Migration and
   rollback:** preserve the latest confirmed dataset and successful timestamp;
   never silently fall back to an outdated legacy cache after a newer
   generation publishes; verify cutover before enabling writes. **Remaining
   decisions:** choose the compatibility strategy and cutover evidence.

3. **M0.5c.3 — Implement atomic publication, upload integrity and
   uncertain-outcome reconciliation**
   **Objective:** publish only complete validated candidates and reconcile
   ambiguous acknowledgements without duplicate publication. **Dependencies:**
   M0.5c.1 and M0.5c.2; parallel with M0.5c.4 after shared contracts are
   stable. **Scope:** inactive candidate assembly, upload validation,
   immutable published generations, operation IDs, generation IDs, candidate
   fingerprints, atomic promotion, timestamp ownership, stale-writer
   protection, confirmed-failure preservation, bounded reconciliation retries
   and idempotent retries. **Exclusions:** source transaction identity and
   duplicate detection, scheduling, UX and final retention/lease policy.
   **Acceptance:** incomplete uploads and staging failures cannot promote;
   confirmed success promotes exactly once; confirmed failure preserves the
   prior generation and timestamp; uncertainty keeps the prior confirmed view
   until durable reconciliation; reconciled success is returned without
   republishing; same-operation fingerprint conflicts fail; stale writers
   cannot win. **Test expectations:** malformed/empty candidates, unresolved
   and zero-dollar records, injected failures, lost acknowledgements, bounded
   retries, concurrent writers and timestamp ownership. **Migration and
   rollback:** keep compatibility reads until publication is verified and
   roll back to the latest confirmed dataset and timestamp. **Remaining
   decisions:** reconciliation retry bounds and observable operation outcomes.

4. **M0.5c.4 — Implement generation-pinned reads, response transport
   integrity and safe generation retirement**
   **Objective:** provide complete consistent reads and retire inactive data
   without disrupting active readers. **Dependencies:** M0.5c.1 and M0.5c.2;
   parallel with M0.5c.3 after shared contracts are stable. **Scope:** pinned
   generation reads, count/page completeness, duplicate/non-progress checks,
   request/response size handling, interrupted-read behavior, reader
   expiration or another safe protection mechanism, cleanup observability and
   bounded retirement. **Exclusions:** selecting distributed infrastructure,
   a worker platform or a final retention duration prematurely. **Acceptance:**
   page replacement cannot mix generations; incomplete or oversized responses
   fail safely; protected generations are not retired; abandoned readers stop
   blocking cleanup; storage remains bounded; legacy fallback cannot silently
   return older data after a newer confirmed generation exists. **Test
   expectations:** concurrent readers/writers, interrupted uploads/reads,
   transport limits, cleanup races, killed readers, expiration, pagination
   completeness and non-progress. **Migration and rollback:** retain
   compatible reads during verification; disable retirement and preserve the
   latest confirmed generation if rollback is required. **Remaining decisions:**
   reader expiration/grace versus durable cross-process protection and
   retention bounds.

### M0.5d — Unified synchronization lifecycle

5. **M0.5d.1 — Establish one application synchronization lifecycle**
   **Objective:** use one lifecycle for onboarding, manual refresh and daily
   automatic synchronization, from retrieval through validated durable
   persistence and safe in-memory application. **Dependencies:** M0.5c.3 and
   M0.5c.4 contracts, DataContext/AuthContext and M0.5a. **Scope:** source
   retrieval and validation, daily scheduling and preferences, candidate
   submission, confirmed persistence before successful application, duplicate
   refresh prevention, stale completion protection, failure and uncertain
   handling, account switching, sign-out, cache clearing, request invalidation,
   demo/CSV isolation and prevention of late operations repopulating cleared
   data. **Exclusions:** changing financial rules, writing to Tiller/Google
   Sheets and redesigning status presentation. **Acceptance:** all three entry
   paths share one lifecycle; application follows confirmed persistence;
   duplicate refreshes and stale completions are blocked; account changes,
   sign-out and cache clearing isolate state; late operations cannot repopulate
   cleared data; failures preserve prior data; uncertainty reconciles with
   bounded retries; demo/CSV never alter Tiller cache or timestamp. **Test
   expectations:** API/React integration for outcomes, scheduling, races,
   account changes, sign-out, cache clearing, late completion, isolation and
   uncertain retries. **Migration and rollback:** retain the current lifecycle
   as fallback while verifying the unified path; preserve latest confirmed data
   and timestamp on rollback. **Remaining decisions:** daily scheduling,
   retry/backoff bounds and onboarding/reset confirmation flow.

### M0.5e — Synchronization and recovery UX

6. **M0.5e.1 — Expose synchronization and recovery states in the UX**
   **Objective:** make confirmed, refreshing, failed, uncertain, unresolved
   and intentionally empty states understandable and recoverable.
   **Dependencies:** M0.5d.1 and M0.5c persistence/read contracts. **Scope:**
   accessible status feedback, recovery/reconciliation actions, successful
   timestamps, preliminary-result labeling, unresolved explanations and
   browser journey verification. **Exclusions:** changing financial rules,
   source writes or choosing persistence/retention architecture. **Acceptance:**
   users distinguish all required states; timestamps appear only after durable
   success; prior data remains visible after failure/uncertainty; recovery
   actions are bounded; preliminary/unresolved results are labeled; status
   feedback is accessible; critical journeys pass in a real browser. **Test
   expectations:** API/React integration and Playwright journeys for onboarding,
   refresh, automatic status, failure, uncertainty/reconciliation, unresolved
   data, empty confirmation, account switching, sign-out, cache clearing and
   CSV/demo isolation. **Migration and rollback:** degrade safely to the
   compatibility lifecycle; preserve the latest confirmed display and
   timestamp on rollback. **Remaining decisions:** approve user-facing copy,
   recovery labels and preliminary/unresolved result presentation.

## 3. Local development independence

Objective: run the useful local/demo product without a mandatory Supabase dependency while retaining compatibility.

Deliverables: local persistence, local synthetic demo initialization, clear migration/fallback behavior and a documented local setup.

Completion: a new local install can load synthetic data and exercise core reporting without external services; authenticated Supabase operation remains supported.

Dependencies/deferred decisions: local storage technology, schema/migration strategy and synchronization ownership.

## 4. Modernization and maintainability

Objective: reduce inconsistency and make changes easier to verify.

Deliverables: shared domain services/types, supported lint/type/test/build checks, accessible components, consistent date/time handling and removal of duplicated calculation paths.

Completion: supported checks are documented and green; critical journeys have browser coverage; module boundaries reflect the domain.

Dependencies/deferred decisions: outcomes of milestones 1–3 and compatibility constraints in the existing Next.js runtime.

## 5. Dashboard experience redesign

Objective: turn correct data into a calm, understandable wealth-building workflow.

Deliverables: clearer cash-flow, trends, portfolio, unresolved-data and household views; actual-versus-adjusted reporting; accessible explanations and account filtering.

Completion: users can trace totals to transactions, distinguish preliminary/synthetic data and understand the next corrective action.

Dependencies/deferred decisions: validated user needs, canonical calculations and saved-view scope.

## 6. Community distribution and onboarding

Objective: make self-hosting and Tiller community use approachable.

Deliverables: homelab deployment path, onboarding, safe configuration, upgrade guidance and support documentation.

Completion: a new user can install, connect read-only Tiller data, verify privacy boundaries and recover from common sync issues.

Dependencies/deferred decisions: local persistence, supported deployment targets and community/commercial licensing direction.

## 7. AI-assisted financial intelligence

Objective: provide explainable, user-controlled insights over trusted data.

Deliverables: Tiller Health Check, anomaly explanations, corrective recommendations and optional AI-assisted summaries with clear provenance.

Completion: insights are grounded in user-approved data, distinguish facts from suggestions, preserve privacy and never mutate source records.

Dependencies/deferred decisions: trustworthy data quality, consent/privacy model, model/provider cost and the boundary between deterministic checks and AI assistance.
