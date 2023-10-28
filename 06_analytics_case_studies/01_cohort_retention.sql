-- Module 06: Monthly cohort retention matrix

WITH first_purchase AS (
  SELECT
    customer_id,
    DATE_TRUNC(MIN(order_date), MONTH) AS cohort_month
  FROM analytics.orders
  WHERE status = 'completed'
  GROUP BY customer_id
),

activity AS (
  SELECT DISTINCT
    o.customer_id,
    fp.cohort_month,
    DATE_TRUNC(o.order_date, MONTH) AS activity_month,
    DATE_DIFF(DATE_TRUNC(o.order_date, MONTH), fp.cohort_month, MONTH) AS month_offset
  FROM analytics.orders AS o
  INNER JOIN first_purchase AS fp
    ON o.customer_id = fp.customer_id
  WHERE o.status = 'completed'
),

cohort_sizes AS (
  SELECT
    cohort_month,
    COUNT(DISTINCT customer_id) AS cohort_users
  FROM first_purchase
  GROUP BY cohort_month
)

SELECT
  a.cohort_month,
  a.month_offset,
  COUNT(DISTINCT a.customer_id) AS active_users,
  cs.cohort_users,
  ROUND(SAFE_DIVIDE(COUNT(DISTINCT a.customer_id), cs.cohort_users), 4) AS retention_rate
FROM activity AS a
INNER JOIN cohort_sizes AS cs
  ON a.cohort_month = cs.cohort_month
GROUP BY a.cohort_month, a.month_offset, cs.cohort_users
ORDER BY a.cohort_month, a.month_offset;
