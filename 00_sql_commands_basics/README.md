# SQL & BigQuery CLI Basics

Quick-reference guide to core SQL query clauses, BigQuery functions, and `bq` CLI commands.

## 1. SQL Clause Execution Order & Core Syntax

| Order | Clause | Example | Purpose |
|---|---|---|---|
| 1 | `FROM` / `JOIN` | `FROM orders o JOIN users u USING (user_id)` | Identify and combine source tables |
| 2 | `WHERE` | `WHERE created_at >= '2023-01-01'` | Filter raw rows before grouping |
| 3 | `GROUP BY` | `GROUP BY 1, 2` | Collapse rows by grouping keys |
| 4 | `HAVING` | `HAVING COUNT(*) >= 5` | Filter aggregated groups |
| 5 | `SELECT` / Window | `SUM(amount) OVER (PARTITION BY user_id)` | Compute columns and window metrics |
| 6 | `QUALIFY` | `QUALIFY ROW_NUMBER() OVER (...) = 1` | Filter window outputs without a subquery |
| 7 | `ORDER BY` / `LIMIT` | `ORDER BY revenue DESC LIMIT 20` | Sort final output and cap rows |

## 2. Everyday BigQuery SQL Functions

| Function | Example | Purpose |
|---|---|---|
| `SAFE_DIVIDE` | `SAFE_DIVIDE(clicks, impressions)` | Return `NULL` instead of divide-by-zero error |
| `SAFE_CAST` | `SAFE_CAST(raw_id AS INT64)` | Cast safely, returning `NULL` on bad input |
| `COALESCE` / `IFNULL` | `COALESCE(nick, full_name, 'Unknown')` | First non-null fallback expression |
| `DATE_TRUNC` | `DATE_TRUNC(order_date, MONTH)` | Truncate date/timestamp to grain |
| `UNNEST` | `FROM events, UNNEST(items) AS item` | Flatten an `ARRAY` column into rows |
| `ARRAY_AGG` | `ARRAY_AGG(sku ORDER BY ts LIMIT 5)` | Collect grouped values into an array |
| `JSON_VALUE` | `JSON_VALUE(payload, '$.event.type')` | Extract scalar string from JSON column |

## 3. `bq` CLI & `sqlfluff` Basics

| Command | Example | Purpose |
|---|---|---|
| `bq ls` | `bq ls --project_id=my-proj` | List datasets or tables in a dataset |
| `bq show` | `bq show --schema my_ds.orders` | Inspect table schema, partitioning, and size |
| `bq query --dry_run` | `bq query --use_legacy_sql=false --dry_run < q.sql` | Estimate bytes scanned before running |
| `bq query` | `bq query --use_legacy_sql=false 'SELECT 1'` | Execute Standard SQL from the terminal |
| `sqlfluff lint` | `uv run sqlfluff lint 01_sql_basics_and_joins` | Lint SQL files against BigQuery dialect |
