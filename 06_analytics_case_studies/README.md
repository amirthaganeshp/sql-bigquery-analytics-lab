# 06 · Production Analytics Case Studies (Cohorts, Sessionization, Funnel, RFM)

End-to-end interview & production SQL patterns verified against seeded tables in DuckDB.

## Segmented Guides
1. **[01_cohort_retention_and_rfm.md](01_cohort_retention_and_rfm.md)** — Monthly acquisition cohort retention matrices and `NTILE(5)` Recency/Frequency/Monetary customer segmentation.
2. **[02_funnel_and_30min_sessionization.md](02_funnel_and_30min_sessionization.md)** — Step-by-step `LAG` inactivity detection (`> 30 min`), cumulative `SUM()` session IDs, and deduplicated funnel conversion rates.

## SQL Modules
- Queries: [01_cohort_retention.sql](01_cohort_retention.sql) · [02_funnel_and_sessionization.sql](02_funnel_and_sessionization.sql) · [03_rfm_segmentation.sql](03_rfm_segmentation.sql)
