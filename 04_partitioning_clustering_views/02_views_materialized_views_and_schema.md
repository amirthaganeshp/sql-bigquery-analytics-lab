# 04.2 · Views vs Materialized Views & `INFORMATION_SCHEMA` ([`02_views_and_materialized_views.sql`](02_views_and_materialized_views.sql))

## What It Means & Why We Need It
Dashboards querying raw billions of rows every 15 minutes burn slots and dollars cleanly avoidable by pre-aggregating—while `INFORMATION_SCHEMA` acts as BigQuery's system audit log to spot expensive queries.

---

## 1. Standard View vs Materialized View vs Table

| Object Type | Stores Data? | Recomputes When? | Auto-Matches Base Queries (`Smart Tuning`)? |
|---|---|---|---|
| **`CREATE VIEW`** | No (saved SQL) | Every query execution | No |
| **`CREATE MATERIALIZED VIEW`** | **Yes (precomputed deltas)** | Auto-refreshed incrementally in background | **Yes!** Queries on the *base table* automatically redirect to the MV for instant speed! |
| **`CREATE TABLE AS SELECT`** | Yes (static snapshot) | Only on scheduled refresh/rebuild | No (dashboards must query snapshot table directly) |

### Auditing Expensive Queries (`INFORMATION_SCHEMA.JOBS`)
Query `region-us.INFORMATION_SCHEMA.JOBS_BY_PROJECT` filtering on `creation_time` and `total_bytes_billed` to rank top-spending SQL scripts by bytes scanned and slot-ms consumed!
