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

Generation-based persistence and transactional replacement remain implementation candidates pending architecture validation.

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
