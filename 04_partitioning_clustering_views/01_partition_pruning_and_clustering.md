# 04.1 · `PARTITION BY` Pruning & `CLUSTER BY` Storage ([`01_partitioned_clustered_tables.sql`](01_partitioned_clustered_tables.sql))

## What It Means & Why We Need It
In BigQuery, on-demand pricing charges **$6.25 per TB scanned**. Without partitioning, `WHERE event_date = '2024-01-15'` still scans **100% of a 1 TB table**! Combining **Partitioning** (splits data into coarse date/integer folders) with **Clustering** (sorts blocks inside each folder by up to 4 columns) eliminates up to **99.9%** of unnecessary I/O.

---

## 1. Visual Storage Hierarchy

```mermaid
flowchart TD
  Table["1,000 GB Events Table"] --> P1["Partition 2024-01-01 (SKIPPED ✓)"]
  Table --> P2["Partition 2024-01-15 (~3 GB)"]
  P2 --> B1["Block A: auth..cart (SKIPPED ✓)"]
  P2 --> B2["Block B: purchase + user_42 (~0.1 GB READ!)"]
```

| Optimization | Partitioning (`PARTITION BY`) | Clustering (`CLUSTER BY`) |
|---|---|---|
| **How it organizes disk** | Separate physical folders (Daily Date, Ingestion Time, or `RANGE_BUCKET` int) | Sorts storage blocks inside each partition by up to **4 columns** (put lowest cardinality/most-filtered first) |
| **Limit** | 1 partition column; **max 10,000 partitions** per table | Up to 4 columns (`STRING`, `INT64`, `DATE`, `BOOL`, etc.) |
| **Cost Predictability** | **Exact upfront dry-run guarantee** | Dynamic block pruning (skipped bytes computed at execution time) |

> **Pruning Trap Alert:** Wrapping a partitioned `TIMESTAMP` column in a function or `CAST` on a date column (`WHERE FORMAT_DATE('%Y-%m', dt) = '2024-01'`) **breaks partition pruning** and forces a full scan! Always filter directly on the partition expression (`WHERE DATE(event_ts) BETWEEN '2024-01-01' AND '2024-01-07'`), and enforce `OPTIONS (require_partition_filter = TRUE)` on large fact tables!
