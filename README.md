# SQL & BigQuery Analytics Lab — Visual Curriculum & DuckDB-Verified Reference

Visually explained, segmented SQL and Google BigQuery guides covering **Core SQL (CRUD, Clauses, Joins, Types & Constraints)**, **BigQuery Architecture (OLTP vs OLAP, Partitioning/Clustering, Copy-Paste `bigquery-public-data` queries)**, window functions, nested `STRUCT`/`ARRAY`, SCD `MERGE`, and analytics case studies—paired with `sqlfluff`-linted queries and DuckDB execution tests.

**Live Interactive Visual Lab:** https://amirthaganeshp.github.io/sql-bigquery-analytics-lab/

---

## Segmented Curriculum (Visual Markdown Guides + Linted SQL)

| Module | Topic Guides (`.md`) | SQL Scripts |
|---|---|---|
| [`00_sql_commands_basics/`](00_sql_commands_basics/README.md) | [01 Core SQL: CRUD, Clauses, Joins & Constraints](00_sql_commands_basics/01_core_sql_crud_clauses_joins_and_constraints.md) · [02 BigQuery Fundamentals & Public Datasets](00_sql_commands_basics/02_bigquery_fundamentals_and_public_datasets.md) | [demo_walkthrough.py](00_sql_commands_basics/demo_walkthrough.py), [query_template.sql](00_sql_commands_basics/query_template.sql) |
| [`01_sql_basics_and_joins/`](01_sql_basics_and_joins/README.md) | [01 Filtering, `HAVING` & `SAFE_DIVIDE`](01_sql_basics_and_joins/01_filtering_aggregation_and_safe_divide.md) · [02 Joins, Anti-Join & `QUALIFY`](01_sql_basics_and_joins/02_joins_and_qualify.md) | [01_filtering_aggregation.sql](01_sql_basics_and_joins/01_filtering_aggregation.sql), [02_joins_and_qualify.sql](01_sql_basics_and_joins/02_joins_and_qualify.sql) |
| [`02_ctes_and_window_functions/`](02_ctes_and_window_functions/README.md) | [01 `ROW_NUMBER`/`RANK`/`DENSE_RANK`](02_ctes_and_window_functions/01_ranking_row_number_rank_dense_rank.md) · [02 Rolling Frames, `LAG` & Recursive CTEs](02_ctes_and_window_functions/02_window_frames_lag_lead_and_recursive_ctes.md) | [01_ranking_and_dedup.sql](02_ctes_and_window_functions/01_ranking_and_dedup.sql), [02_running_totals_and_lag_lead.sql](02_ctes_and_window_functions/02_running_totals_and_lag_lead.sql), [03_recursive_ctes.sql](02_ctes_and_window_functions/03_recursive_ctes.sql) |
| [`03_bigquery_types_arrays_structs/`](03_bigquery_types_arrays_structs/README.md) | [01 `STRUCT`, `ARRAY` & `UNNEST`](03_bigquery_types_arrays_structs/01_structs_arrays_and_unnest.md) · [02 `JSON_VALUE` & `SAFE_CAST`](03_bigquery_types_arrays_structs/02_json_safe_cast_and_dates.md) | [01_arrays_structs_unnest.sql](03_bigquery_types_arrays_structs/01_arrays_structs_unnest.sql), [02_json_and_safe_functions.sql](03_bigquery_types_arrays_structs/02_json_and_safe_functions.sql) |
| [`04_partitioning_clustering_views/`](04_partitioning_clustering_views/README.md) | [01 `PARTITION BY` & `CLUSTER BY`](04_partitioning_clustering_views/01_partition_pruning_and_clustering.md) · [02 Materialized Views & Cost Audits](04_partitioning_clustering_views/02_views_materialized_views_and_schema.md) | [01_partitioned_clustered_tables.sql](04_partitioning_clustering_views/01_partitioned_clustered_tables.sql), [02_views_and_materialized_views.sql](04_partitioning_clustering_views/02_views_and_materialized_views.sql) |
| [`05_stored_procedures_udfs_scripting/`](05_stored_procedures_udfs_scripting/README.md) | [01 `MERGE` SCD1/SCD2](05_stored_procedures_udfs_scripting/01_merge_scd1_scd2_patterns.md) · [02 Procedures, Dynamic SQL & UDFs](05_stored_procedures_udfs_scripting/02_stored_procedures_dynamic_sql_and_udfs.md) | [01_stored_procedure_merge_scd.sql](05_stored_procedures_udfs_scripting/01_stored_procedure_merge_scd.sql), [02_dynamic_sql_and_loops.sql](05_stored_procedures_udfs_scripting/02_dynamic_sql_and_loops.sql), [03_udfs_and_tvfs.sql](05_stored_procedures_udfs_scripting/03_udfs_and_tvfs.sql) |
| [`06_analytics_case_studies/`](06_analytics_case_studies/README.md) | [01 Cohort Retention & RFM](06_analytics_case_studies/01_cohort_retention_and_rfm.md) · [02 30-Min Sessionization & Funnel](06_analytics_case_studies/02_funnel_and_30min_sessionization.md) | [01_cohort_retention.sql](06_analytics_case_studies/01_cohort_retention.sql), [02_funnel_and_sessionization.sql](06_analytics_case_studies/02_funnel_and_sessionization.sql), [03_rfm_segmentation.sql](06_analytics_case_studies/03_rfm_segmentation.sql) |

---

## Automated Verification

```bash
uv sync
uv run ruff check .
uv run sqlfluff lint 01_sql_basics_and_joins 02_ctes_and_window_functions 03_bigquery_types_arrays_structs 04_partitioning_clustering_views 05_stored_procedures_udfs_scripting 06_analytics_case_studies
uv run pytest -v
```
