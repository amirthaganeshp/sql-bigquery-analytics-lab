# 05 · Stored Procedures, `MERGE` (SCD1/SCD2), Dynamic SQL & UDFs

Build idempotent warehouse upserts (`MERGE`), multi-step scripts with `EXCEPTION` blocks, dynamic partition sweeps (`EXECUTE IMMEDIATE`), and reusable scalar/table functions.

## Segmented Guides
1. **[01_merge_scd1_scd2_patterns.md](01_merge_scd1_scd2_patterns.md)** — Atomic `MERGE INTO` decision matrix and Slowly Changing Dimensions (SCD Type 1 overwrite vs SCD Type 2 valid-from/valid-to history).
2. **[02_stored_procedures_dynamic_sql_and_udfs.md](02_stored_procedures_dynamic_sql_and_udfs.md)** — `DECLARE`, `EXCEPTION WHEN ERROR`, `EXECUTE IMMEDIATE`, SQL/JS UDFs, and Table-Valued Functions (`TVF`).

## SQL Modules
- Queries: [01_stored_procedure_merge_scd.sql](01_stored_procedure_merge_scd.sql) · [02_dynamic_sql_and_loops.sql](02_dynamic_sql_and_loops.sql) · [03_udfs_and_tvfs.sql](03_udfs_and_tvfs.sql)
