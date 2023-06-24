-- Module 03: BigQuery JSON parsing and SAFE_ defensive casting

WITH payloads AS (
  SELECT
    'evt_1' AS event_id,
    '{"user":{"id":"u_42","tier":"pro"},"amount":"129.50","date":"2023-05-14"}' AS raw_json
  UNION ALL
  SELECT
    'evt_2' AS event_id,
    '{"user":{"id":"u_99","tier":"free"},"amount":"not_a_number","date":"bad-date"}' AS raw_json
)

SELECT
  event_id,
  JSON_VALUE(raw_json, '$.user.id') AS user_id,
  JSON_VALUE(raw_json, '$.user.tier') AS tier,
  SAFE_CAST(JSON_VALUE(raw_json, '$.amount') AS NUMERIC) AS amount_num,
  SAFE.PARSE_DATE('%Y-%m-%d', JSON_VALUE(raw_json, '$.date')) AS parsed_date
FROM payloads;
