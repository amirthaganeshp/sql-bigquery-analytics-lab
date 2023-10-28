-- Module 06: 30-minute inactivity sessionization and funnel conversion

WITH lagged_events AS (
  SELECT
    user_id,
    event_ts,
    event_name,
    LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts) AS prev_event_ts
  FROM analytics.web_events
),

session_flags AS (
  SELECT
    user_id,
    event_ts,
    event_name,
    CASE
      WHEN prev_event_ts IS NULL THEN 1
      WHEN TIMESTAMP_DIFF(event_ts, prev_event_ts, MINUTE) > 30 THEN 1
      ELSE 0
    END AS is_new_session
  FROM lagged_events
),

sessionized AS (
  SELECT
    user_id,
    event_ts,
    event_name,
    SUM(is_new_session) OVER (
      PARTITION BY user_id
      ORDER BY event_ts
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS session_seq
  FROM session_flags
)

SELECT
  COUNT(DISTINCT CONCAT(user_id, '-', CAST(session_seq AS STRING))) AS total_sessions,
  COUNT(DISTINCT IF(event_name = 'view_item', CONCAT(user_id, '-', CAST(session_seq AS STRING)), NULL)) AS viewed_sessions,
  COUNT(DISTINCT IF(event_name = 'add_to_cart', CONCAT(user_id, '-', CAST(session_seq AS STRING)), NULL)) AS cart_sessions,
  COUNT(DISTINCT IF(event_name = 'purchase', CONCAT(user_id, '-', CAST(session_seq AS STRING)), NULL)) AS purchase_sessions
FROM sessionized;
