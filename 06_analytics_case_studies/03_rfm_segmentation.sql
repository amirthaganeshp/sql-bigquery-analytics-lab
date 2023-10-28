-- Module 06: RFM (Recency, Frequency, Monetary) scoring with NTILE(5)

WITH customer_stats AS (
  SELECT
    customer_id,
    DATE_DIFF(DATE '2023-07-01', MAX(order_date), DAY) AS recency_days,
    COUNT(*) AS frequency,
    SUM(amount_usd) AS monetary_usd
  FROM analytics.orders
  WHERE status = 'completed' AND order_date < DATE '2023-07-01'
  GROUP BY customer_id
),

scored AS (
  SELECT
    customer_id,
    recency_days,
    frequency,
    ROUND(monetary_usd, 2) AS monetary_usd,
    NTILE(5) OVER (ORDER BY recency_days DESC) AS r_score,
    NTILE(5) OVER (ORDER BY frequency ASC) AS f_score,
    NTILE(5) OVER (ORDER BY monetary_usd ASC) AS m_score
  FROM customer_stats
)

SELECT
  customer_id,
  recency_days,
  frequency,
  monetary_usd,
  r_score,
  f_score,
  m_score,
  CASE
    WHEN r_score >= 4 AND f_score >= 4 AND m_score >= 4 THEN 'Champions'
    WHEN r_score >= 3 AND f_score >= 3 THEN 'Loyal'
    WHEN r_score <= 2 AND f_score >= 3 THEN 'At Risk'
    ELSE 'Developing'
  END AS segment
FROM scored
ORDER BY (r_score + f_score + m_score) DESC, monetary_usd DESC;
