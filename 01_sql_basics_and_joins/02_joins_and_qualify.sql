-- Module 01: Joins and QUALIFY to filter latest order per customer without a subquery

SELECT
  c.customer_id,
  c.segment,
  o.order_id,
  o.order_date,
  o.amount_usd
FROM analytics.customers AS c
INNER JOIN analytics.orders AS o
  ON c.customer_id = o.customer_id
WHERE o.status = 'completed'
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY c.customer_id
  ORDER BY o.order_date DESC, o.order_id DESC
) = 1;

-- Anti-join: customers with zero completed orders
SELECT
  c.customer_id,
  c.email
FROM analytics.customers AS c
LEFT JOIN analytics.orders AS o
  ON c.customer_id = o.customer_id AND o.status = 'completed'
WHERE o.order_id IS NULL;
