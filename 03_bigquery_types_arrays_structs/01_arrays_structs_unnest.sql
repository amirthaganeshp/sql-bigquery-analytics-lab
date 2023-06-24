-- Module 03: BigQuery STRUCT, ARRAY, UNNEST WITH OFFSET, and ARRAY_AGG

WITH raw_sessions AS (
  SELECT
    'u_101' AS user_id,
    [
      STRUCT('page_view' AS event_name, 1 AS step_order, 10 AS latency_ms),
      STRUCT('add_to_cart' AS event_name, 2 AS step_order, 24 AS latency_ms),
      STRUCT('purchase' AS event_name, 3 AS step_order, 45 AS latency_ms)
    ] AS events
)

SELECT
  s.user_id,
  ev.event_name,
  ev.step_order,
  ev.latency_ms,
  pos AS zero_based_idx
FROM raw_sessions AS s
CROSS JOIN UNNEST(s.events) AS ev WITH OFFSET AS pos
WHERE ev.latency_ms >= 10;

-- Re-aggregating flattened rows back into bounded, ordered STRUCT arrays
SELECT
  customer_id,
  ARRAY_AGG(
    STRUCT(order_id, order_date, amount_usd)
    ORDER BY order_date DESC
    LIMIT 5
  ) AS recent_orders
FROM analytics.orders
GROUP BY customer_id;
