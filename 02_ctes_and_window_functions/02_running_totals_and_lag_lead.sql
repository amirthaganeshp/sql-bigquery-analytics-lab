-- Module 02: Rolling window frames, running totals, and LAG/LEAD period-over-period growth

WITH monthly_rev AS (
  SELECT
    DATE_TRUNC(order_date, MONTH) AS month_start,
    SUM(amount_usd) AS revenue_usd
  FROM analytics.orders
  WHERE status = 'completed'
  GROUP BY DATE_TRUNC(order_date, MONTH)
)

SELECT
  month_start,
  revenue_usd,
  SUM(revenue_usd) OVER (
    ORDER BY month_start
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS ytd_running_total,
  AVG(revenue_usd) OVER (
    ORDER BY month_start
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ) AS rolling_3m_avg,
  LAG(revenue_usd, 1) OVER (ORDER BY month_start) AS prev_month_rev,
  ROUND(
    SAFE_DIVIDE(
      revenue_usd - LAG(revenue_usd, 1) OVER (ORDER BY month_start),
      LAG(revenue_usd, 1) OVER (ORDER BY month_start)
    ) * 100,
    2
  ) AS mom_growth_pct
FROM monthly_rev
ORDER BY month_start;
