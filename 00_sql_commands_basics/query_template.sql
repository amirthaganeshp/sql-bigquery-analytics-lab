-- Reusable Analytical SQL Query Template (CTE -> Aggregate -> Rank)
WITH cleaned_orders AS (
  SELECT
    order_id,
    customer_id,
    DATE_TRUNC(order_date, MONTH) AS order_month,
    COALESCE(amount_usd, 0.0) AS amount_usd
  FROM analytics.orders
  WHERE status = 'completed'
),

customer_totals AS (
  SELECT
    c.customer_id,
    c.segment,
    COUNT(o.order_id) AS order_count,
    COALESCE(SUM(o.amount_usd), 0.0) AS total_spend
  FROM analytics.customers AS c
  LEFT JOIN cleaned_orders AS o
    ON c.customer_id = o.customer_id
  GROUP BY c.customer_id, c.segment
)

SELECT
  customer_id,
  segment,
  order_count,
  total_spend,
  DENSE_RANK() OVER (ORDER BY total_spend DESC) AS spend_rank
FROM customer_totals
ORDER BY spend_rank, customer_id;
