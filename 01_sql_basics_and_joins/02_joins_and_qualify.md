# 01.2 · `INNER`, `LEFT`, Anti-Joins & BigQuery `QUALIFY`

## What It Means & Why We Need It
Joins combine tables by matching keys—but putting a filter in the wrong place (`WHERE` vs `ON`) silently turns a `LEFT JOIN` back into an `INNER JOIN`! Meanwhile, BigQuery's **`QUALIFY`** clause lets you filter window results (`ROW_NUMBER = 1`) in one flat query instead of nested subqueries.

---

## 1. Visual Join Matrix

```text
Customers C: {1, 2, 3}       Orders O: {1, 2}

INNER JOIN        LEFT JOIN          LEFT ANTI-JOIN (O.id IS NULL)
C ∩ O = {1, 2}    All C = {1, 2, 3}  Only C \ O = {3}
Matched rows      O cols NULL for 3  Finds customers with 0 orders!
```

> **LEFT JOIN Pitfall:** Putting `WHERE o.status = 'completed'` drops customer `3` (where `o.status IS NULL`), turning your `LEFT JOIN` into an `INNER JOIN`! Put right-table filters inside **`ON c.id = o.id AND o.status = 'completed'`**, as shown in [`02_joins_and_qualify.sql`](02_joins_and_qualify.sql).

---

## 2. Latest Order per Customer via `QUALIFY` ([`02_joins_and_qualify.sql`](02_joins_and_qualify.sql))

```sql
SELECT
  c.customer_id,
  o.order_id,
  o.order_date,
  o.amount_usd
FROM analytics.customers AS c
INNER JOIN analytics.orders AS o
  ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY c.customer_id
  ORDER BY o.order_date DESC, o.order_id DESC
) = 1;
```
