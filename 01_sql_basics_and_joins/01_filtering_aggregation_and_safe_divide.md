# 01.1 · Filtering, Aggregation, NULL Traps & `SAFE_DIVIDE`

## What It Means & Why We Need It
In SQL, **the order you write clauses (`SELECT ... FROM ... WHERE ...`) is NOT the order the database runs them**. Filtering early with `WHERE`, safeguarding division by zero with `SAFE_DIVIDE`, and avoiding `NULL` boolean traps prevents silent missing rows and pipeline crashes.

---

## 1. Visual Execution Pipeline

```mermaid
flowchart LR
  FROM["1. FROM / JOIN"] --> WHERE["2. WHERE (row filter)"]
  WHERE --> GROUP["3. GROUP BY (buckets)"]
  GROUP --> HAVING["4. HAVING (bucket filter)"]
  HAVING --> WIN["5. WINDOW / OVER"]
  WIN --> QUALIFY["6. QUALIFY (window filter)"]
  QUALIFY --> SELECT["7. SELECT → ORDER BY → LIMIT"]
```

| Clause | Filters Before or After Grouping? | Can Use `SUM()` / `COUNT()`? | Typical Mistake |
|---|---|---|---|
| **`WHERE`** | Before `GROUP BY` (individual rows) | No | Filtering raw dates in `HAVING` (forces full scan + huge grouping RAM!) |
| **`HAVING`** | After `GROUP BY` (collapsed buckets) | **Yes** | Writing `HAVING status = 'ok'` when `WHERE status = 'ok'` is 10× faster |
| **`QUALIFY`** | After Window (`ROW_NUMBER`, `LAG`) | Can filter window columns directly! | Wrapping every top-1 filter in an extra subquery/CTE |

---

## 2. Three Classic SQL Pitfalls & BigQuery Fixes

1. **Zero Division Crash (`10 / 0`):** Standard `/` fails the entire query on a single zero denominator. Always use **`SAFE_DIVIDE(revenue, orders)`** (returns `NULL` cleanly instead of crashing!).
2. **`NULL` Poisoning `NOT IN`:** If `SELECT id FROM blocked` contains even ONE `NULL`, `WHERE user_id NOT IN (...)` evaluates `UNKNOWN` and returns **zero rows**! Always use **`LEFT JOIN ... WHERE right.id IS NULL`** or **`NOT EXISTS`**.
3. **Concatenation / Math with `NULL`:** Wrap nullable metrics with **`COALESCE(discount, 0)`** before adding (`100 + NULL = NULL`!).

```sql
SELECT
  country,
  COUNT(*) AS total_orders,
  ROUND(SAFE_DIVIDE(SUM(amount_usd), COUNT(*)), 2) AS avg_order_usd
FROM analytics.orders
WHERE status = 'completed'
GROUP BY country
HAVING COUNT(*) >= 10;
```
