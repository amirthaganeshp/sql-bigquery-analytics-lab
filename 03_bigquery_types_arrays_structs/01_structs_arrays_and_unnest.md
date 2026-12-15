# 03.1 · `STRUCT`, `ARRAY`, `UNNEST` & `ARRAY_AGG` ([`01_arrays_structs_unnest.sql`](01_arrays_structs_unnest.sql))

## What It Means & Why We Need It
Traditional SQL forces every parent-child table (`orders` + `order_items`) into separate tables requiring expensive network shuffle `JOIN`s. BigQuery stores child arrays *inside* the parent row (`STRUCT` = named tuple object, `ARRAY` = list), and **`UNNEST()`** flattens that local array into rows in memory with **zero network shuffle**!

---

## 1. Visual Flattening (`UNNEST`) & Re-Packing (`ARRAY_AGG`)

```text
Stored Nested Row:
  order_id=101, items=[ {sku:"A", qty:2}, {sku:"B", qty:1} ]
                         │
                         ▼  FROM orders, UNNEST(items) AS item
Flattened Rows:
  order_id=101, item.sku="A", item.qty=2
  order_id=101, item.sku="B", item.qty=1
```

| Pattern | Behavior on Empty `items = []` | Best Used For |
|---|---|---|
| **`FROM t, UNNEST(t.items) AS x`** (`CROSS JOIN`) | **Drops** parent row `t` if array is empty `[]`! | Expanding valid non-empty line items |
| **`FROM t LEFT JOIN UNNEST(t.items) AS x`** | **Keeps** parent row `t` with `NULL` fields for `x` | Preserving zero-item orders / sessions cleanly |
| **Scalar subquery `SELECT (SELECT SUM(i.qty) FROM UNNEST(items) i)`** | Computes total **without** flattening or duplicating `orders` rows! | Fast per-order sums with zero `GROUP BY`! |
| **`ARRAY_AGG(STRUCT(sku, qty) ORDER BY qty DESC LIMIT 3)`** | Packs child rows back into a top-3 nested `ARRAY<STRUCT>` | Building denormalized analytical marts |
