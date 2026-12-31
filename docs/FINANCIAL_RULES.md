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
