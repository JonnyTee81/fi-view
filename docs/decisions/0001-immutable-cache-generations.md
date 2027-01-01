# ADR 0001: Immutable cache generations with atomic promotion

- Status: Accepted
- Date: 2027-01-01
- Scope: VizFlow synchronization persistence

## Context and problem

VizFlow reads Tiller and Google Sheets data but must never write to either
source. Its own cache must publish a complete, validated dataset without
showing a partially replaced cache, losing the last confirmed dataset after a
failed refresh, or mixing pages from different replacements. The existing
cache route deletes transactions and categories before inserting replacements;
those operations are not one publication boundary. The current paginated GET
is fail-safe for a stable dataset, but concurrent replacement can still mix
logical states.

The approved synchronization contract also requires database-confirmed
successful timestamps, preservation of unresolved records, rejection of
invalid required financial fields, isolation of demo and temporary CSV data,
uncertain-outcome reconciliation, account/user isolation and stale-writer
protection. These requirements are defined by [FR-10 and FR-11](../FINANCIAL_RULES.md)
and the [synchronization contract](../ARCHITECTURE.md#synchronization-contract-requirements),
not by either experimental adapter.

## Decision drivers

- Financial integrity and preservation of the prior confirmed dataset.
- Complete candidate validation before publication.
- Consistent reads across paginated requests.
- Idempotent retries with candidate-fingerprint conflict detection.
- Authenticated user isolation and compatibility with Supabase RLS.
- Recovery from uncertain network outcomes.
- A path compatible with future local persistence.
- Bounded operational complexity and storage.

## Alternatives considered

### Transactional replacement

Replace the current rows, metadata and operation outcome in one database
transaction, using a revision token to detect a replacement during reads. This
is simpler and had lower submission and unpaginated-read latency in the
experiment. The independent evaluation found a release-blocking prototype
defect: an already-successful operation ID returned success before comparing a
new candidate fingerprint. It also requires reader retry logic and careful
cleanup-free handling of concurrent page reads.

### Immutable generations

Stage the complete candidate in a new generation, then atomically promote a
small user-scoped active-generation pointer together with the successful
timestamp and operation outcome. Readers pin a generation for all pages;
retired generations are cleaned up only when safe. This adds storage,
retention and cleanup machinery, but makes the published dataset immutable
and gives readers a natural consistency boundary.

### Other designs

Staging tables with a mutable published view, distributed leases, background
workers and infrastructure-specific coordination remain implementation
options or operational mechanisms, not selected architecture. No distributed
lease, worker, provider or retention duration is selected by this ADR.

## Selected architecture

Use immutable, user-scoped cache generations with atomic promotion.

```mermaid
flowchart TD
    Rsrc[Read Tiller or Google Sheets] --> V[Validate complete candidate]
    V -->|reject| Fval[Confirmed validation failure: preserve prior confirmed generation and timestamp]
    V -->|accept| C[Assemble inactive candidate generation]
    C --> I[Upload complete transactions and categories]
    I --> S{Candidate complete and valid?}
    S -->|no| Fupload[Confirmed upload failure: preserve prior confirmed generation and timestamp]
    S -->|yes| M[Attempt atomic promotion]
    M -->|committed| Y[Confirmed publication success]
    M -->|promotion failed| Fprom[Confirmed promotion failure: preserve prior confirmed generation and timestamp]
    M -->|acknowledgement uncertain| U[Uncertain acknowledgement]
    Y --> A[Active user-scoped generation]
    A --> O[Open reader pins generation ID]
    O --> G[All paginated reads use pinned generation]
    G --> X[Close reader / expire protection]
    X --> T[Retire generations within bounded policy]
    U --> Q[Durably reconcile operation ID and fingerprint]
    Q -->|confirmed success: do not republish| A
    Q -->|confirmed failure| Frec[Confirmed reconciliation failure: preserve prior confirmed generation and timestamp]
    Q -->|retry permitted| Rretry[Bounded reconciliation retry]
    Rretry --> Q
    Q -->|retry exhausted| Ufinal[Unresolved outcome: preserve prior confirmed view and report uncertainty]
```

The production design must make the following publication boundary explicit:

1. Validate the complete candidate before staging it. Invalid dates, amounts
   and required columns reject the candidate; missing/unknown categories and
   accounts remain visible as unresolved. Unexpectedly empty results remain
   rejected unless initial setup or an explicitly confirmed reset applies.
2. Assemble an inactive candidate generation from complete transaction and
   category uploads. Published generations are immutable; inactive candidates
   may be assembled, validated and abandoned before publication. An incomplete
   upload or staging failure cannot promote any generation.
3. Stage transactions and categories under one user-scoped operation. The
   candidate fingerprint and operation identity are durable. Reusing an
   operation ID with a different fingerprint is a conflict, never a success.
4. Promote the active generation, successful timestamp and database-confirmed
   operation outcome atomically. Confirmed publication success changes the
   active pointer exactly once. A confirmed publication failure preserves the
   prior confirmed generation and timestamp.
5. Treat a lost acknowledgement as unresolved, not as success or failure.
   Durable reconciliation checks the operation ID and candidate fingerprint.
   A reconciled successful operation returns its already-published result and
   must not republish it. An unresolved outcome preserves the prior confirmed
   view and permits bounded reconciliation retries.
6. Make publication retries safe and idempotent. Identical retries reconcile
   or return the existing durable outcome; a different fingerprint for the
   same operation ID conflicts; no retry may create a second publication.
7. Require unconditional stale-writer protection at the persistence boundary;
   caller-provided revision checks alone are insufficient.
8. Pin the generation ID when a paginated reader starts. Every page, count and
   completion check uses that ID and rejects incomplete or non-progressing
   retrieval. A reader must not observe a mixed generation.
9. Retire old generations under an explicit bounded policy. Reader expiration,
   safe retries and a conservative grace period may be sufficient; durable
   cross-process leases are an open implementation choice.

These concepts are distinct:

- **Synchronization operation ID** identifies one requested publication and
  its durable outcome. It is the idempotency and reconciliation key.
- **Generation ID** identifies one immutable candidate or published dataset.
  A retry of an already-successful operation must return the existing
  generation rather than publish another one.
- **Candidate fingerprint** identifies the normalized content of the complete
  candidate submitted for an operation. It detects same-operation conflicts.
- **Tiller source transaction identity** identifies a source transaction for
  future duplicate detection. It is a domain identity, not an operation ID,
  generation ID or candidate fingerprint, and remains deferred work that must
  not block M0.5c.

The cache remains read-only with respect to Tiller and Google Sheets. Demo and
temporary CSV data do not enter these generations. Authenticated user
predicates and RLS remain mandatory even when generation IDs are known.

## Independent evaluation evidence

The independent evaluation compared the transactional and generation
prototypes against synthetic PostgreSQL fixtures (1,000/50 through
25,000/500 transactions/categories) in disposable, network-disabled
PostgreSQL 17 containers. Both prototypes passed complete replacement,
rollback, timestamp-failure, unexpected-empty, reader and lost-ack scenarios
within that harness. The generation prototype passed the evaluator's
same-operation/different-fingerprint conflict test; the transactional
prototype did not.

The evidence is experimental, not a production guarantee. T14 incomplete or
non-progressing application/API retrieval was unverified. T16 cleanup during
an active read was only partially demonstrated because the generation
prototype's reader protection was process-local, not a cross-process database
guarantee. Supabase Auth/RLS, application timestamp ownership, source identity,
duplicate detection, request isolation and real HTTP transport limits were
also unverified.

Measured medians included Node adapter work, SQL serialization, Docker/psql
startup, transfer and JSON parsing, with no process-overhead subtraction. At
25k/500, transactional versus generation submission was 446 ms versus 599 ms,
unpaginated retrieval 111 ms versus 153 ms, and page-500 retrieval 8,258 ms
versus 4,276 ms. The largest serialized fixture was 5,440,786 bytes. These
measurements are local adapter observations, not production HTTP latency,
database-native timings or proof of a transport limit.

## Trade-offs and consequences

Benefits include immutable published data, a straightforward generation-pinned
read model, atomic coordination of data and metadata, and a durable place to
reconcile uncertain operations. Failures preserve the prior confirmed view.

Costs include additional rows and indexes, cleanup/recovery logic, migration
complexity, and the need to define reader protection and storage bounds. A
generation can be abandoned after a crashed operation, so cleanup must be
safe, observable and bounded. The design does not solve source identity,
duplicate semantics or financial classification; those remain separate
domain requirements.

## Remaining implementation requirements

- Verify the production schema, category uniqueness constraints and exact
  transaction/category payload limits before migration.
- Integrate Supabase Auth and RLS tests for every generation, operation and
  reader query; never trust a client-supplied user or generation ID.
- Enforce candidate fingerprint conflict detection and stale-writer ordering
  in the database transaction, including concurrent retries.
- Preserve the current complete-pagination/non-progress contract and add
  interrupted-upload and incomplete-read tests.
- Define reader expiration or a durable cross-process lease, cleanup ordering,
  bounded retention, abandoned-operation recovery and metrics.
- Migrate existing cache data compatibly, with an explicit rollback path that
  preserves the latest confirmed generation and successful timestamp. A
  compatibility strategy and cutover verification must prevent silent fallback
  to an outdated legacy cache after a newer generation has been successfully
  published; the specific migration mechanism is not selected here.
- Keep successful timestamp ownership after database-confirmed promotion;
  never update it merely on source retrieval or in-memory application.
- Verify account switching, sign-out, cache clearing, demo isolation and CSV
  isolation at the application boundary.
- Test concurrent writers/readers and uncertain network completion through the
  actual API transport, not only an adapter.

## Conditions for revisiting

Revisit this decision if measured target-deployment storage/cleanup cost is
unacceptable, if a simpler design proves equivalent integrity with durable
fingerprint conflicts and consistent reads, if future local persistence cannot
represent generation promotion safely, or if product requirements change from
preserving confirmed history and consistent reads. A revisit requires new
evidence covering the currently unverified production boundaries.
