# Canonical financial rules

These rules describe intended domain behavior independently of current implementation. Tiller remains the authoritative record; VizFlow is read-only and must not write to Tiller or Google Sheets.

### FR-01 — Wealth-building dashboard

Default reporting separates take-home income, living expenses, savings contributions, investments and unallocated surplus.

### FR-02 — Transfers

Support configurable category mappings for transfer purposes and prevent double-counting internal transfers. The mapping model and treatment of external transfers remain open questions.

### FR-03 — Refunds and reimbursements

Expense-category refunds and reimbursements reduce spending by default. Category-level exceptions are supported.

### FR-04 — Source authority

Tiller is authoritative for financial transactions. VizFlow never writes to Tiller or Google Sheets and never requests write permissions.

### FR-05 — Unresolved transactions

Separate unresolved transactions from recognized financial totals. Clearly label preliminary results and recommend corrective action in Tiller.

### FR-06 — Savings rate

The default savings rate is `(take-home income - living expenses) / take-home income`. Additional perspectives may be introduced later.

### FR-07 — Debt payments

Treat full mortgage and installment loan payments as expenses initially. Principal allocation is deferred.

### FR-08 — Actual and adjusted reporting

Preserve actual totals alongside adjusted reporting and temporary exclusions. Saved views are deferred.

### FR-09 — Transaction identity

Preserve transaction identity and prevent duplicate imports. Flag suspected duplicates without automatically discarding potentially legitimate transactions.

### FR-10 — Synchronization

Display cached data immediately when available. Support configurable daily synchronization, manual refresh and successful synchronization timestamps. Preserve prior valid data when synchronization fails.

Synchronization is successful only when the complete candidate has passed validation and durable persistence has completed. A source read, in-memory application, or partially persisted candidate is not a successful synchronization. An unexpectedly empty result preserves the prior successful dataset and timestamp; an empty dataset is valid only during initial setup or after an explicitly confirmed source reset. The product must explain the distinction and provide recovery options.

### FR-11 — Persistence and history

Retain Supabase compatibility while introducing local persistence. Cache expiration must remain independent of financial reporting history.

### FR-12 — Portfolio data

Clearly identify synthetic portfolio information. Real Tiller balance-history integration is deferred.

### FR-13 — Period comparisons

Use intelligent equivalent-period comparisons and consistent local calendar dates.

### FR-14 — Negative and zero-income scenarios

Support negative savings rates and explicit funding shortfalls. Handle zero-income periods sensibly without invalid numerical results or misleading percentages.

### FR-15 — Transaction splits

Transaction splits are managed entirely by Tiller.

### FR-16 — Household reporting

Provide consolidated household reporting with individual account filtering. Configurable account groups and household ownership perspectives are deferred.

### FR-17 — Reporting preferences

VizFlow may maintain reporting preferences, category mappings, account groups and exclusions. It must never permit individual transaction classification overrides.

## Synchronization validation policy

Validation applies to the complete candidate before it can replace a previously successful dataset. It is severity-based:

| Condition | Severity | Candidate behavior | Reporting behavior |
|---|---|---|---|
| Missing category | Unresolved | Retain the record | Keep it visible and separate from recognized totals |
| Unknown category | Unresolved | Retain the record | Keep it visible and separate from recognized totals |
| Missing account name | Unresolved | Retain the record | Keep it visible and separate from recognized totals |
| Missing or invalid date | Rejected | Reject synchronization | Preserve prior valid data and timestamp |
| Missing or invalid amount | Rejected | Reject synchronization | Preserve prior valid data and timestamp |
| Missing required column | Rejected | Reject synchronization | Explain the missing column and preserve prior valid data |
| Completely blank spreadsheet row | Ignored | Ignore the row | Do not treat it as a financial record |
| Legitimate zero-dollar amount | Accepted | Retain the record | Process normally |
| Unexpectedly empty result | Rejected by default | Preserve prior valid data and timestamp | Explain that an empty result requires confirmation or recovery |
| Confirmed initial setup or source reset with no records | Accepted | Establish an empty dataset | Explain that the dataset is intentionally empty |

Malformed financial records are never silently discarded while reporting a successful synchronization. Source corrections remain entirely within Tiller in accordance with FR-04. Unresolved records follow FR-05 and remain visible, but excluded from recognized financial totals.

## Synchronization outcomes

The following terms are distinct:

- **Source retrieval**: reading source sheets or another approved source without changing application state.
- **Candidate validation**: classifying the complete retrieved candidate using the severity policy above.
- **Durable persistence**: successfully storing the validated candidate in VizFlow's persistence layer.
- **Successful synchronization**: validation passed, durable persistence completed, and the successful timestamp was recorded.
- **In-memory application**: applying a candidate to the active view; this alone is not synchronization success.
- **Failed synchronization**: retrieval, validation, persistence or timestamp completion failed; prior valid data and timestamp remain active.
- **Uncertain synchronization**: a network interruption leaves durable persistence status unknown; do not classify the operation as success or failure until persistent storage is reconciled. Keep the previous confirmed display, show an uncertainty warning, avoid duplicate publication or stale replacement during retry, and use confirmed persistent state for the successful timestamp.
- **Completion with unresolved records**: synchronization succeeded, but retained unresolved records are visibly separate from recognized totals.
- **Temporary CSV analysis**: isolated in-memory analysis that never changes Tiller cache or synchronization metadata.

## CSV ownership

CSV imports operate in isolated temporary memory. VizFlow clearly identifies CSV as the active source, never overwrites or merges it with the Tiller cache, never changes the Tiller synchronization timestamp, and does not persist CSV financial records. Users can return to the previous Tiller dashboard without resynchronizing. Persistent independent datasets remain deferred.

## Synthetic worked examples

These examples are deliberately small and suitable for future regression tests.

| Scenario | Inputs | Expected result |
|---|---|---|
| Income, expenses and savings rate | Take-home income `$5,000`; living expenses `$3,500`; savings contributions `$500`; investment contributions `$700` | Available for wealth building is `$1,500`; savings rate `(5,000 - 3,500) / 5,000 = 30%`; unallocated surplus is `$300` after `$500 + $700` of contributions. Contributions do not reduce the default savings-rate denominator or numerator; available savings and unallocated surplus are distinct measures. |
| Refund reduces expenses | Grocery expense `-$120`; grocery refund `+$20` | Net grocery spending `$100`; the refund does not become `$20` of new spending. |
| Internal transfer | Checking `-$1,000` to savings and savings `+$1,000` | Internal transfer excluded from income/expense totals; no `$2,000` of household activity is created. |
| Negative savings rate | Take-home income `$4,000`; living expenses `$4,600` | Savings rate `-15%`; funding shortfall `$600` is explicit. |
| Zero-income period | Take-home income `$0`; living expenses `$400` | Spending `$400` and a funding shortfall are reported; savings rate is `N/A`, never `NaN` or an invented percentage. |
| Unresolved transaction | Income `$2,000`; recognized expense `$600`; unresolved `-$150` | Recognized savings rate is `(2,000 - 600) / 2,000 = 70%`; unresolved `$150` is separate and the result is preliminary. |
| Confirmed repeated import | The same transaction source identity appears twice | Count it once; the repeated import is not a second purchase. |
| Legitimate similar purchases | Two same-day coffee purchases, `-$5` each, with distinct source identities | Count both; total spending is `$10`. |
| Similar transactions with insufficient identity evidence | Two similar `-$5` purchases without enough evidence to establish identity | Preserve both and flag them for investigation; do not choose an identity implementation or discard either automatically. |
| Failed synchronization | Prior valid cache: income `$2,000`, expense `$800`; refresh fails | Continue displaying the prior cache and prior successful timestamp; show refresh failure and do not replace valid data with an empty/partial result. |
| Missing category | Transaction has a valid date, amount and account but no category | Retain and display it as unresolved; exclude it from recognized category totals. |
| Unknown category | Transaction category is not present in the recognized category set | Retain and display it as unresolved; exclude it from recognized category totals. |
| Missing account | Transaction has a valid date and amount but no account name | Retain and display it as unresolved; exclude it from account-recognized totals. |
| Invalid date or amount | One record has an invalid date or nonnumeric amount | Reject the entire synchronization; preserve the previous dataset and timestamp. |
| Blank spreadsheet row | A row contains no financial values | Ignore the row; it is not a rejected financial record. |
| Zero-dollar transaction | Valid record with amount `$0` | Accept and retain it; zero is not treated as missing or invalid. |
| Confirmed empty reset | User confirms that the source was intentionally reset and contains no records | Establish an explicitly empty dataset and explain the empty state; this is distinct from a failed retrieval. |
| Temporary CSV analysis | CSV contains income `$2,000` and expense `$800` | Analyze in isolated memory, label CSV as the source, leave Tiller cache/timestamp unchanged, and allow return to the prior Tiller dashboard. |
| Ambiguous network completion | Candidate submission is followed by a network interruption before the response is received | Keep the previous confirmed display, show synchronization as uncertain, reconcile persistent storage before retry/result classification, and use confirmed persistence for the timestamp without duplicate publication or stale replacement. |
