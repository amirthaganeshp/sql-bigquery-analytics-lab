-- Module 05: BigQuery Scripting loops, temp tables, and parameterized EXECUTE IMMEDIATE

CREATE OR REPLACE PROCEDURE analytics.sp_backfill_daily_summary(
  IN start_date DATE,
  IN end_date DATE
)
BEGIN
  DECLARE cur_date DATE DEFAULT start_date;

  ASSERT start_date <= end_date AS 'start_date must be on or before end_date';

  CREATE TEMP TABLE tmp_backfill_log (
    processed_date DATE,
    row_count INT64
  );

  WHILE cur_date <= end_date DO
    EXECUTE IMMEDIATE '''
      DELETE FROM analytics.daily_order_summary
      WHERE summary_date = @target_date
    '''
    USING cur_date AS target_date;

    EXECUTE IMMEDIATE '''
      INSERT INTO analytics.daily_order_summary (summary_date, order_count, total_usd)
      SELECT
        order_date,
        COUNT(*),
        COALESCE(SUM(amount_usd), 0)
      FROM analytics.orders
      WHERE order_date = @target_date AND status = 'completed'
      GROUP BY order_date
    '''
    USING cur_date AS target_date;

    INSERT INTO tmp_backfill_log (processed_date, row_count)
    VALUES (cur_date, @@row_count);

    SET cur_date = DATE_ADD(cur_date, INTERVAL 1 DAY);
  END WHILE;

  SELECT
    processed_date,
    row_count
  FROM tmp_backfill_log
  ORDER BY processed_date;
END;
