# 04 · BigQuery Partitioning, Clustering, Materialized Views & `INFORMATION_SCHEMA`

Control query scan bills (**up to 99%+ bytes reduction**) via storage layout and metadata introspection.

## Segmented Guides
1. **[01_partition_pruning_and_clustering.md](01_partition_pruning_and_clustering.md)** — Date/Integer `PARTITION BY`, 4-column `CLUSTER BY` block sorting, `require_partition_filter`, and pruning anti-patterns.
2. **[02_views_materialized_views_and_schema.md](02_views_materialized_views_and_schema.md)** — Logical Views vs auto-refreshing Materialized Views vs `INFORMATION_SCHEMA` cost auditing.

## SQL Modules
- Queries: [01_partitioned_clustered_tables.sql](01_partitioned_clustered_tables.sql) · [02_views_and_materialized_views.sql](02_views_and_materialized_views.sql)
