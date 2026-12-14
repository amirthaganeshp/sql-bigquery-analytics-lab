# SQL & BigQuery Analytics Lab

Basic-to-advanced SQL and Google BigQuery SQL reference covering analytical queries, nested types, storage optimization, scripting, stored procedures, UDFs, and real-world analytics case studies.

**Live Interactive Visual Lab:** https://amirthaganeshp.github.io/sql-bigquery-analytics-lab/

## Modules

| Module | Concepts Covered |
|---|---|
| `00_sql_commands_basics` | SQL anatomy & execution order, BigQuery functions, `bq` CLI, dummy CSVs + DuckDB demo & template |
| `01_sql_basics_and_joins` | Filtering, `GROUP BY`/`HAVING`, `SAFE_DIVIDE`, joins, `QUALIFY` |
| `02_ctes_and_window_functions` | `ROW_NUMBER`/`RANK`/`DENSE_RANK`, rolling frames, `LAG`/`LEAD`, recursive CTEs |
| `03_bigquery_types_arrays_structs` | `STRUCT`, `ARRAY`, `UNNEST`, `ARRAY_AGG`, `JSON_VALUE`, `SAFE_CAST` |
| `04_partitioning_clustering_views` | Time/range `PARTITION BY`, `CLUSTER BY`, materialized views, `INFORMATION_SCHEMA` |
| `05_stored_procedures_udfs_scripting` | `CREATE PROCEDURE`, `DECLARE`/`SET`, exception blocks, `MERGE` (SCD1/SCD2), dynamic SQL, UDFs/TVFs |
| `06_analytics_case_studies` | Cohort retention, 30-min sessionization, funnel conversion, RFM scoring |

## Verification

- **BigQuery dialect linting/parsing:** `sqlfluff lint` (`dialect = bigquery`) across all SQL modules
- **Executable query verification:** `pytest` executes analytical queries (`JOIN`, window frames, recursive CTEs, `MERGE`, cohort retention, sessionization, RFM) in DuckDB against seeded test tables

```bash
uv sync
uv run ruff check .
uv run sqlfluff lint 01_sql_basics_and_joins 02_ctes_and_window_functions 03_bigquery_types_arrays_structs 04_partitioning_clustering_views 05_stored_procedures_udfs_scripting 06_analytics_case_studies
uv run pytest -v
```
