# 03 · BigQuery Nested Types (`STRUCT`, `ARRAY`, `UNNEST`) & `JSON` / `SAFE_CAST`

Model pre-joined hierarchical event logs cleanly inside BigQuery without slow multi-billion-row shuffle joins.

## Segmented Guides
1. **[01_structs_arrays_and_unnest.md](01_structs_arrays_and_unnest.md)** — `STRUCT` vs `ARRAY`, flattening via `CROSS JOIN UNNEST` vs `LEFT JOIN UNNEST`, and re-packing via `ARRAY_AGG`.
2. **[02_json_safe_cast_and_dates.md](02_json_safe_cast_and_dates.md)** — `JSON_VALUE` vs `JSON_QUERY`, crash-proof `SAFE_CAST`, and `TIMESTAMP`/`DATE_TRUNC` UTC functions.

## SQL Modules
- Queries: [01_arrays_structs_unnest.sql](01_arrays_structs_unnest.sql) · [02_json_and_safe_functions.sql](02_json_and_safe_functions.sql)
