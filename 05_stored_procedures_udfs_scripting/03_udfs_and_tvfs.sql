-- Module 05: Persistent SQL UDF, JavaScript UDF, and Table-Valued Function (TVF)

CREATE OR REPLACE FUNCTION analytics.fn_normalize_email(raw_email STRING)
RETURNS STRING
AS (
  LOWER(TRIM(raw_email))
);

CREATE OR REPLACE FUNCTION analytics.fn_mask_token(token STRING, visible_tail INT64)
RETURNS STRING
LANGUAGE js
AS r'''
  if (!token) return null;
  if (token.length <= visible_tail) return "*".repeat(token.length);
  return "*".repeat(token.length - visible_tail) + token.slice(-visible_tail);
''';

CREATE OR REPLACE TABLE FUNCTION analytics.tvf_top_customers(
  min_date DATE,
  max_date DATE,
  top_n INT64
)
AS (
  SELECT
    customer_id,
    COUNT(*) AS order_count,
    SUM(amount_usd) AS total_spend_usd
  FROM analytics.orders
  WHERE
    order_date BETWEEN min_date AND max_date
    AND status = 'completed'
  GROUP BY customer_id
  ORDER BY total_spend_usd DESC
  LIMIT top_n
);
