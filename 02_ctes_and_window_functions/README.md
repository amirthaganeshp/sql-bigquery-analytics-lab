# 02 · CTEs, Window Functions & Recursive Queries

Compute rankings, deduplications, rolling 7-day sums, session gaps (`LAG`/`LEAD`), and hierarchical trees **without collapsing rows**.

## Segmented Guides
1. **[01_ranking_row_number_rank_dense_rank.md](01_ranking_row_number_rank_dense_rank.md)** — Exact tie-breaking comparison (`ROW_NUMBER` vs `RANK` vs `DENSE_RANK`) and deduplication patterns.
2. **[02_window_frames_lag_lead_and_recursive_ctes.md](02_window_frames_lag_lead_and_recursive_ctes.md)** — `ROWS BETWEEN` vs `RANGE BETWEEN` sliding frames, `LAG`/`LEAD` deltas, and `WITH RECURSIVE` date spines & trees.

## SQL Modules
- Queries: [01_ranking_and_dedup.sql](01_ranking_and_dedup.sql) · [02_running_totals_and_lag_lead.sql](02_running_totals_and_lag_lead.sql) · [03_recursive_ctes.sql](03_recursive_ctes.sql)
