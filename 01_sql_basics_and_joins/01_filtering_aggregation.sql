-- Module 01: Filtering, safe arithmetic, conditional aggregation, and HAVING

SELECT
  o.customer_id,
  COUNT(*) AS order_count,
  SUM(o.amount_usd) AS total_spend_usd,
  ROUND(AVG(o.amount_usd), 2) AS avg_order_usd,
  SUM(CASE WHEN o.status = 'refunded' THEN 1 ELSE 0 END) AS refund_count,
  ROUND(
    SAFE_DIVIDE(
      SUM(CASE WHEN o.status = 'refunded' THEN o.amount_usd ELSE 0 END),
      SUM(o.amount_usd)
    ),
    4
  ) AS refund_rate
FROM analytics.orders AS o
WHERE
  o.order_date >= DATE '2023-01-01'
  AND o.order_date < DATE '2023-07-01'
GROUP BY o.customer_id
HAVING COUNT(*) >= 2 AND SUM(o.amount_usd) > 100.0;
