# 05.1 · Atomic `MERGE INTO`, SCD Type 1 vs Type 2 ([`01_stored_procedure_merge_scd.sql`](01_stored_procedure_merge_scd.sql))

## What It Means & Why We Need It
Running separate `DELETE` + `INSERT` statements creates a window where downstream dashboards see **empty tables**, and crashes leave duplicate rows if retried. BigQuery **`MERGE INTO`** performs inserts, updates, and soft-deletes in one **atomic, idempotent** transaction!

---

## 1. Visual Decision Flow of `MERGE INTO`

```mermaid
flowchart TD
  Join["Match Target T against Staged Source S ON key"]
  Join -- "WHEN MATCHED AND hash changed" --> Upd["UPDATE existing row (or close SCD2 valid_to!)"]
  Join -- "WHEN NOT MATCHED BY TARGET" --> Ins["INSERT new customer/entity row"]
  Join -- "WHEN NOT MATCHED BY SOURCE" --> Del["Optional DELETE or set is_active = FALSE"]
```

| Pattern | How History Is Stored | Columns Used | When to Use |
|---|---|---|---|
| **SCD Type 1** | Overwrites `segment = S.segment` in place | `updated_at` | Current contact email, typo fixes |
| **SCD Type 2** | Expires old row (`valid_to = run_ts, is_current = FALSE`) & inserts new active row | `valid_from`, `valid_to`, `is_current` | Historical pricing, territory, or loyalty tier audits! |

> **Pitfall Alert:** `MERGE` fails with *"UPDATE/MERGE must match at most one source row"* if your staging table `S` has duplicate keys! Always deduplicate `S` with `QUALIFY ROW_NUMBER() OVER (...) = 1` first!
