# 03.2 · JSON Extraction (`JSON_VALUE`), `SAFE_CAST` & Dates ([`02_json_and_safe_functions.sql`](02_json_and_safe_functions.sql))

## What It Means & Why We Need It
Semi-structured webhook payloads contain unvalidated JSON strings, malformed integers (`"N/A"`), and mixed timestamp strings. Using crash-proof BigQuery scalar functions prevents one bad row out of 100 million from failing a scheduled DAG.

---

## 1. Function Cheat Sheet

| Need | Crashing Function | Crash-Proof BigQuery Alternative | Result on Bad Input |
|---|---|---|---|
| Convert string to `INT64`/`NUMERIC` | `CAST('abc' AS INT64)` (fails job!) | **`SAFE_CAST('abc' AS INT64)`** | Returns `NULL` cleanly |
| Extract scalar string/number from JSON | — | **`JSON_VALUE(payload, '$.user.id')`** | Extracts scalar `"42"` cleanly (`NULL` if absent) |
| Extract nested JSON array/object | `JSON_VALUE(p, '$.tags')` returns `NULL`! | **`JSON_QUERY(payload, '$.tags')`** | Returns JSON substring `'["a","b"]'` |
| Truncate timestamp to week/month | Manual string slicing | **`DATE_TRUNC(DATE(ts), MONTH)`** | Exact UTC calendar boundary |
| Elapsed duration between timestamps | Subtracting dates | **`TIMESTAMP_DIFF(end_ts, start_ts, MINUTE)`** | Exact integer delta (powering sessionization!) |
