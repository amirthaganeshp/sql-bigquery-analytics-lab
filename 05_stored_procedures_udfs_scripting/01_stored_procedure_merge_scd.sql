-- Module 05: BigQuery Stored Procedure with IN/OUT params, exception handling, and SCD MERGE

CREATE OR REPLACE PROCEDURE analytics.sp_upsert_customers_scd1(
  IN run_date DATE,
  OUT rows_affected INT64
)
BEGIN
  DECLARE batch_ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP();

  BEGIN
    MERGE INTO analytics.dim_customer AS target
    USING (
      SELECT
        customer_id,
        email,
        tier,
        updated_date
      FROM analytics.stg_customers
      WHERE updated_date = run_date
      QUALIFY ROW_NUMBER() OVER (
        PARTITION BY customer_id
        ORDER BY updated_date DESC
      ) = 1
    ) AS src
      ON target.customer_id = src.customer_id
    WHEN MATCHED AND (
      target.email != src.email OR target.tier != src.tier
    ) THEN
      UPDATE SET
        email = src.email,
        tier = src.tier,
        updated_at = batch_ts
    WHEN NOT MATCHED THEN
      INSERT (customer_id, email, tier, created_at, updated_at)
      VALUES (src.customer_id, src.email, src.tier, batch_ts, batch_ts);

    SET rows_affected = @@row_count;
  EXCEPTION WHEN ERROR THEN
    INSERT INTO analytics.pipeline_audit_log (proc_name, run_date, status, error_message, logged_at)
    VALUES ('sp_upsert_customers_scd1', run_date, 'FAILED', @@error.message, CURRENT_TIMESTAMP());
    RAISE;
  END;
END;
