# VizFlow local Supabase integration environment

This directory is a disposable, synthetic-only integration environment for
Issue #10. It is separate from the application Supabase config and normal
Vitest suite.

```bash
npm run test:integration:safety
npm run supabase:integration:start
npm run supabase:integration:reset
npm run test:integration:supabase
npm run supabase:integration:stop
```

Compose uses project ID `vizflow-issue10` and a dedicated network. Only
Postgres, Auth, PostgREST and the API gateway are started. The harness verifies that the
API endpoint is loopback-only before tests run. Docker resources must carry
verified Compose project, owner, service, image and identity evidence; ambiguous
resources are rejected. It never reads `.env` files, uses hosted Supabase, or
prints generated keys.

`prepare-schema.mjs` deterministically derives the test migration from the
tracked production schema and additive migrations. Run it with
`node integration/scripts/prepare-schema.mjs --check` to detect drift; reset
regenerates it before resetting the database. Production schema and migration
files are not modified by this environment.

The safety suite covers foreign-resource collisions, unsafe bindings, teardown
planning, startup volume recovery, pgTAP output validation and temporary-asset cleanup.
The SQL tests cover pgTAP policy,
uniqueness, zero-dollar records, required fields, genuine multi-table rollback,
and a separate authenticated transaction that is committed and verified from
another database session. A savepoint rollback restores mutations within the
same transaction; it is distinct from the committed control. Failed pgTAP
assertions raise through `finish(true)` and are also validated as TAP before
the integration command can continue. The Vitest suite covers all 36 table/operation/
principal authorization combinations with two disposable users and an
anonymous client.

To remove only this test project and its local data volume, use:

```bash
npm run supabase:integration:remove
```
