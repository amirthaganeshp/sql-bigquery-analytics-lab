# 00 · SQL & BigQuery Anatomy, Basics & Query Template

Start here before `01_sql_basics_and_joins`. This module explains how a SQL query is structured and executed, covers core SQL statements/functions and `bq` CLI commands, provides dummy CSV tables in `demo_data/`, and includes a runnable DuckDB walkthrough (`demo_walkthrough.py`) plus a reusable CTE template (`query_template.sql`).

---

## 1. Anatomy of a SQL Query & Execution Order

You **write** SQL top-to-bottom starting with `SELECT`, but the database engine **executes** it starting from `FROM`:

```sql
-- Written order                   -- Engine execution order
SELECT                             -- 5. Project columns & window functions
  c.segment,
  COUNT(o.order_id) AS orders,
  SUM(o.amount_usd) AS revenue
FROM `project.dataset.customers` c -- 1. Load & alias base table
LEFT JOIN `project.dataset.orders` o -- 2. Match joined rows
  ON c.customer_id = o.customer_id
WHERE o.status = 'completed'       -- 3. Filter individual rows
GROUP BY c.segment                 -- 4. Collapse rows into groups
HAVING COUNT(o.order_id) >= 1      -- 5b. Filter aggregated groups
QUALIFY ROW_NUMBER() OVER (        -- 6. Filter window outputs (BigQuery)
  ORDER BY revenue DESC
) <= 5
ORDER BY revenue DESC              -- 7. Sort final result set
LIMIT 10;                          -- 8. Return top N rows
```

### BigQuery Hierarchy
`Project` → `Dataset` (schema) → `Table / View / Routine` (`project.dataset.table`).

---

## 2. SQL Command Families

| Family | Commands | Purpose |
|---|---|---|
| **DQL** (Query) | `SELECT`, `WITH` (CTEs) | Read & analyze data without mutating tables |
| **DDL** (Schema) | `CREATE TABLE`, `ALTER`, `DROP`, `CREATE VIEW` | Define or modify schemas, tables, partitions |
| **DML** (Write) | `INSERT`, `UPDATE`, `DELETE`, `MERGE` | Insert, update, delete, or upsert rows |
| **Scripting** | `DECLARE`, `SET`, `BEGIN ... EXCEPTION` | Procedural control in BigQuery scripts/procedures |

---

## 3. Core Clauses, Operators & Functions

| Category | Syntax / Function | Example |
|---|---|---|
| **Filtering** | `=`, `IN`, `BETWEEN`, `LIKE`, `IS NULL` | `WHERE segment IN ('enterprise', 'smb') AND email IS NOT NULL` |
| **Conditionals** | `CASE WHEN ... THEN ... ELSE ... END` | `CASE WHEN amount >= 100 THEN 'high' ELSE 'low' END` |
| **Aggregations** | `COUNT(*)`, `COUNT(DISTINCT id)`, `SUM`, `AVG` | `COUNT(DISTINCT customer_id) AS active_buyers` |
| **Null safety** | `COALESCE`, `IFNULL`, `SAFE_DIVIDE`, `SAFE_CAST` | `SAFE_DIVIDE(clicks, impressions)` *(returns `NULL` if `0`)* |
| **Dates** | `DATE_TRUNC`, `DATE_DIFF`, `CURRENT_DATE` | `DATE_TRUNC(order_date, MONTH)` |
| **Strings** | `LOWER`, `TRIM`, `CONCAT`, `REGEXP_CONTAINS` | `LOWER(TRIM(email))` |
| **Joins** | `INNER JOIN`, `LEFT JOIN`, `FULL OUTER JOIN` | `LEFT JOIN` keeps unmatched left rows as `NULL` |

---

## 4. `bq` CLI & `sqlfluff` Commands

| Command | Example | Purpose |
|---|---|---|
| `bq ls` | `bq ls --project_id=my-proj` | List datasets or tables |
| `bq show` | `bq show --schema my_ds.orders` | Inspect table schema, partitioning, and row count |
| `bq query --dry_run` | `bq query --use_legacy_sql=false --dry_run < q.sql` | Estimate bytes scanned before billing |
| `bq query` | `bq query --use_legacy_sql=false 'SELECT 1'` | Run Standard SQL query from CLI |
| `sqlfluff lint` | `uv run sqlfluff lint 01_sql_basics_and_joins` | Lint SQL against BigQuery dialect |

---

## 5. Dummy Data, Runnable Demo & Query Template

Sample tables live in [demo_data/](demo_data):
- [demo_data/customers.csv](demo_data/customers.csv)
- [demo_data/orders.csv](demo_data/orders.csv)

Run the step-by-step DuckDB demo to see each SQL building block execute on those CSVs:

```bash
uv run python 00_sql_commands_basics/demo_walkthrough.py
```

Copy [query_template.sql](query_template.sql) when starting any new analytical query (clean CTE → aggregate → rank/qualify).
