# 02.2 · Window Frames (`ROWS` vs `RANGE`), `LAG`/`LEAD` & Recursive CTEs

## What It Means & Why We Need It
Default `OVER (ORDER BY day)` uses `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`—meaning **duplicate dates sum all tied rows together**, whereas **`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`** steps strictly by physical row count (`7`-row rolling average).

---

## 1. Visual Anatomy of Rolling Frames & `LAG`/`LEAD`

```text
Timeline:     [Day 1]   [Day 2]   [Day 3]   [Day 4]
LAG(val, 1):   NULL      Day 1     Day 2     Day 3     ◀── Looks backward (prior step)
LEAD(val, 1):  Day 2     Day 3     Day 4     NULL      ◀── Looks forward (next step)

ROWS BETWEEN 2 PRECEDING AND CURRENT ROW (at Day 4): [Day 2, Day 3, Day 4]
```

```mermaid
flowchart LR
  Anchor["1. Anchor Member (Base Root e.g. level=1 or start_date)"] --> Union["UNION ALL"]
  Union --> Step["2. Recursive Term (joins CTE to next child / +1 day)"]
  Step --> Guard{"Reached leaf / end_date?"}
  Guard -- No --> Step
  Guard -- Yes --> Output["Complete Hierarchy / Continuous Date Spine"]
```

- **Rolling Sum & Day-over-Day Delta ([`02_running_totals_and_lag_lead.sql`](02_running_totals_and_lag_lead.sql)):** `SUM(rev) OVER (ORDER BY dt ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)` and `rev - LAG(rev) OVER (ORDER BY dt)`.
- **Recursive Date Spine / Org Tree ([`03_recursive_ctes.sql`](03_recursive_ctes.sql)):** BigQuery supports `WITH RECURSIVE` up to depth limit (always include an explicit `WHERE` termination stop condition!).
