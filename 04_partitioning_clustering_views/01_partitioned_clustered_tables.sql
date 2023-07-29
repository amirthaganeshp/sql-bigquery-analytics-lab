-- Module 04: Partitioned & clustered BigQuery DDL and partition-pruning options

CREATE OR REPLACE TABLE analytics.events_partitioned (
  event_id STRING NOT NULL,
  user_id STRING NOT NULL,
  event_type STRING NOT NULL,
  event_ts TIMESTAMP NOT NULL,
  country_code STRING,
  revenue_usd NUMERIC
)
PARTITION BY DATE(event_ts)
CLUSTER BY event_type, user_id
OPTIONS (
  description = 'Daily-partitioned event table clustered for event/user lookups',
  partition_expiration_days = 730,
  require_partition_filter = TRUE
);

-- Integer-range partitioned table for numeric tenant/account buckets
CREATE OR REPLACE TABLE analytics.account_metrics_range (
  account_bucket INT64 NOT NULL,
  metric_date DATE NOT NULL,
  active_users INT64
)
PARTITION BY RANGE_BUCKET(account_bucket, GENERATE_ARRAY(0, 10000, 100))
CLUSTER BY metric_date;
