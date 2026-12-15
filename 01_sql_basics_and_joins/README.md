# 01 · SQL Basics, Filtering, Joins & BigQuery `QUALIFY`

Core relational foundations: execution order (`WHERE` vs `HAVING`), safe division (`SAFE_DIVIDE`), `INNER`/`LEFT`/Anti-joins, and BigQuery's `QUALIFY` clause.

## Segmented Guides
1. **[01_filtering_aggregation_and_safe_divide.md](01_filtering_aggregation_and_safe_divide.md)** — `WHERE` vs `HAVING`, NULL pitfalls (`COALESCE`, `NOT IN`), `SAFE_DIVIDE`, and `COUNT(*)` vs `COUNT(col)`.
2. **[02_joins_anti_joins_and_qualify.md](02_joins_anti_joins_and_qualify.md)** — Visual Join comparison (`INNER`, `LEFT`, Anti-join `IS NULL`) and filtering Top-1 per group directly via `QUALIFY`.

## SQL Modules
- Queries: [01_filtering_aggregation.sql](01_filtering_aggregation.sql) · [02_joins_and_qualify.sql](02_joins_and_qualify.sql)
