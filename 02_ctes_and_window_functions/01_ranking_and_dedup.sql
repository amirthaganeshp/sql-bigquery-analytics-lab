-- Module 02: Window ranking (ROW_NUMBER vs RANK vs DENSE_RANK) and top-N per group

WITH category_revenue AS (
  SELECT
    category,
    product_id,
    SUM(amount_usd) AS revenue_usd
  FROM analytics.order_items
  GROUP BY category, product_id
)

SELECT
  category,
  product_id,
  revenue_usd,
  ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue_usd DESC, product_id ASC) AS row_num,
  RANK() OVER (PARTITION BY category ORDER BY revenue_usd DESC) AS rnk,
  DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue_usd DESC) AS dense_rnk
FROM category_revenue
QUALIFY DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue_usd DESC) <= 3
ORDER BY category ASC, revenue_usd DESC;
