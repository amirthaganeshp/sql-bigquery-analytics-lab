# 06.1 · Cohort Retention & RFM Customer Segmentation ([`01`](01_cohort_retention.sql) · [`03`](03_rfm_segmentation.sql))

## What They Mean & Why We Need Them
Aggregate monthly revenue hides whether **new signups stay loyal** or churn immediately after Month 0 while old whales mask the drop! **Cohort Retention** tracks each signup month side-by-side over `Month 0, 1, 2...`, while **RFM Segmentation** scores customers by **R**ecency, **F**requency, and **M**onetary value (`1–5` quintiles).

---

## 1. Visual Cohort Matrix & RFM Formula

```text
Cohort Month │ Users │ M0 (Signup) │ M1      │ M2
2024-01      │ 1,000 │ 100.0%      │ 42.0%   │ 31.5%
2024-02      │ 1,200 │ 100.0%      │ 48.5% ◄─┴─ Better onboarding improved Month-1 retention!
```

| Metric | How SQL Computes It | Direction of `Score = 5` (Best) |
|---|---|---|
| **Recency (`R`)** | `DATE_DIFF(ref_date, MAX(order_date), DAY)` | Smallest days-since-last-order (`ORDER BY recency_days DESC` in `NTILE(5)`) |
| **Frequency (`F`)** | `COUNT(DISTINCT order_id)` | Most repeat orders (`ORDER BY order_count ASC` in `NTILE(5)`) |
| **Monetary (`M`)** | `SUM(amount_usd)` | Highest lifetime spend (`ORDER BY total_spend ASC` in `NTILE(5)`) |
