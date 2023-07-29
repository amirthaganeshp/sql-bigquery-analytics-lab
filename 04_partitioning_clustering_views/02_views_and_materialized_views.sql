-- Module 04: Standard views, materialized views, and INFORMATION_SCHEMA cost audit

CREATE OR REPLACE VIEW analytics.v_completed_orders AS
SELECT
  order_id,
  customer_id,
  order_date,
  amount_usd
FROM analytics.orders
WHERE status = 'completed';

CREATE OR REPLACE MATERIALIZED VIEW analytics.mv_daily_revenue
PARTITION BY order_date
OPTIONS (
  enable_refresh = TRUE,
  refresh_interval_minutes = 60
) AS
SELECT
  order_date,
  COUNT(*) AS order_count,
  SUM(amount_usd) AS total_revenue_usd
FROM analytics.orders
WHERE status = 'completed'
GROUP BY order_date;

-- Audit top byte-scanning queries over the past 7 days via INFORMATION_SCHEMA
SELECT
  user_email,
  job_id,
  ROUND(total_bytes_billed / POW(1024, 3), 3) AS gb_billed,
  SUBSTR(query, 1, 120) AS query_preview
FROM `region-us`.INFORMATION_SCHEMA.JOBS_BY_PROJECT
WHERE
  creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
  AND job_type = 'QUERY'
  AND state = 'DONE'
ORDER BY total_bytes_billed DESC
LIMIT 20;
