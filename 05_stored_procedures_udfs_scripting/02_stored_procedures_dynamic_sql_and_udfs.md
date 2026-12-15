# 05.2 · Procedures, `EXECUTE IMMEDIATE` & UDFs/TVFs ([`02`](02_dynamic_sql_and_loops.sql) · [`03`](03_udfs_and_tvfs.sql))

## What It Means & Why We Need It
BigQuery scripting adds procedural variables (`DECLARE`), error handlers (`BEGIN ... EXCEPTION WHEN ERROR`), loop-driven backfills across partitions (`EXECUTE IMMEDIATE ... USING`), and reusable custom functions (`CREATE FUNCTION` / `CREATE TABLE FUNCTION`).

---

## 1. Scripting & Function Building Blocks

| Construct | Why We Need It | Key Rule |
|---|---|---|
| **`DECLARE` / `SET`** | Store cutoff timestamps, row counts (`@@row_count`), or dynamic bounds cleanly inside procedures | Must appear at the start of a `BEGIN...END` block |
| **`EXCEPTION WHEN ERROR`** | Catch failures, log error text (`@@error.message`) to an audit table, and roll back cleanly | Prevents silent half-completed backfills |
| **`EXECUTE IMMEDIATE`** | Run parameterized queries or dynamic DDL (`USING cutoff_date`) | Always pass values via `@param` in `USING` — **never** concatenate user strings (`SQL injection` risk!) |
| **SQL UDF vs JS UDF** | Custom scalar business formula (`clean_domain(url)`) | **SQL UDFs** inline cleanly at native C++ speed; only use **JS UDFs** for complex regex/JSON loops! |
| **Table-Valued Function (`TVF`)** | Parameterized reusable multi-row subquery (`SELECT * FROM analytics.active_cohort('2024-01-01')`) | Think of a TVF as a View that takes arguments! |
