import re
from datetime import date, datetime
from pathlib import Path

import duckdb
import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent


def _bq_to_duckdb(sql: str) -> str:
    """Adapt BigQuery-specific syntax tokens for local DuckDB execution tests."""
    adapted = sql
    adapted = re.sub(
        r"DATE_TRUNC\(([^,]+),\s*MONTH\)",
        r"DATE_TRUNC('month', \1)",
        adapted,
    )
    adapted = re.sub(
        r"DATE_DIFF\((.+?),\s*([^,]+),\s*MONTH\)",
        r"DATE_DIFF('month', \2, \1)",
        adapted,
    )
    adapted = re.sub(
        r"DATE_DIFF\((.+?),\s*([^,]+),\s*DAY\)",
        r"DATE_DIFF('day', \2, \1)",
        adapted,
    )
    adapted = re.sub(
        r"TIMESTAMP_DIFF\(([^,]+),\s*([^,]+),\s*MINUTE\)",
        r"DATE_DIFF('minute', \2, \1)",
        adapted,
    )
    adapted = adapted.replace("CAST(employee_name AS STRING)", "CAST(employee_name AS VARCHAR)")
    adapted = adapted.replace("CAST(session_seq AS STRING)", "CAST(session_seq AS VARCHAR)")
    return adapted


@pytest.fixture()
def db() -> duckdb.DuckDBPyConnection:
    conn = duckdb.connect(":memory:")
    conn.execute("CREATE SCHEMA analytics;")
    conn.execute(
        "CREATE MACRO SAFE_DIVIDE(a, b) AS CASE WHEN b = 0 THEN NULL ELSE a * 1.0 / b END;"
    )

    conn.execute("""
        CREATE TABLE analytics.customers (customer_id VARCHAR, segment VARCHAR, email VARCHAR);
        INSERT INTO analytics.customers VALUES
            ('c1', 'enterprise', 'c1@example.com'),
            ('c2', 'smb', 'c2@example.com'),
            ('c3', 'smb', 'c3@example.com');

        CREATE TABLE analytics.orders (
            order_id INT, customer_id VARCHAR, order_date DATE, amount_usd DOUBLE, status VARCHAR
        );
        INSERT INTO analytics.orders VALUES
            (1, 'c1', DATE '2023-01-10', 80.0, 'completed'),
            (2, 'c1', DATE '2023-02-15', 150.0, 'completed'),
            (3, 'c1', DATE '2023-03-01', 30.0, 'refunded'),
            (4, 'c2', DATE '2023-02-20', 200.0, 'completed'),
            (5, 'c2', DATE '2023-04-05', 50.0, 'completed');

        CREATE TABLE analytics.order_items (
            category VARCHAR, product_id VARCHAR, amount_usd DOUBLE
        );
        INSERT INTO analytics.order_items VALUES
            ('cloud', 'p1', 300.0), ('cloud', 'p2', 200.0),
            ('cloud', 'p3', 200.0), ('cloud', 'p4', 50.0);

        CREATE TABLE analytics.employees (
            employee_id INT, manager_id INT, employee_name VARCHAR
        );
        INSERT INTO analytics.employees VALUES
            (1, NULL, 'Alice'), (2, 1, 'Bob'), (3, 2, 'Carol');

        CREATE TABLE analytics.web_events (
            user_id VARCHAR, event_ts TIMESTAMP, event_name VARCHAR
        );
        INSERT INTO analytics.web_events VALUES
            ('u1', TIMESTAMP '2023-05-01 10:00:00', 'view_item'),
            ('u1', TIMESTAMP '2023-05-01 10:10:00', 'add_to_cart'),
            ('u1', TIMESTAMP '2023-05-01 12:00:00', 'view_item'),
            ('u1', TIMESTAMP '2023-05-01 12:05:00', 'purchase');
    """)
    return conn


def test_filtering_aggregation(db: duckdb.DuckDBPyConnection):
    sql = _bq_to_duckdb(
        (REPO_ROOT / "01_sql_basics_and_joins/01_filtering_aggregation.sql").read_text()
    )
    rows = db.execute(sql).fetchall()
    assert len(rows) == 2
    by_cust = {r[0]: r for r in rows}
    assert by_cust["c1"][1] == 3
    assert by_cust["c1"][2] == pytest.approx(260.0)
    assert by_cust["c2"][1] == 2


def test_joins_and_qualify(db: duckdb.DuckDBPyConnection):
    raw = (REPO_ROOT / "01_sql_basics_and_joins/02_joins_and_qualify.sql").read_text()
    stmts = [s.strip() for s in raw.split(";") if s.strip()]

    latest = db.execute(_bq_to_duckdb(stmts[0])).fetchall()
    assert {(r[0], r[2]) for r in latest} == {("c1", 2), ("c2", 5)}

    anti = db.execute(_bq_to_duckdb(stmts[1])).fetchall()
    assert anti == [("c3", "c3@example.com")]


def test_ranking_running_totals_and_recursive_cte(db: duckdb.DuckDBPyConnection):
    rank_sql = _bq_to_duckdb(
        (REPO_ROOT / "02_ctes_and_window_functions/01_ranking_and_dedup.sql").read_text()
    )
    ranked = db.execute(rank_sql).fetchall()
    assert [r[1] for r in ranked] == ["p1", "p2", "p3", "p4"]

    run_sql = _bq_to_duckdb(
        (REPO_ROOT / "02_ctes_and_window_functions/02_running_totals_and_lag_lead.sql").read_text()
    )
    monthly = db.execute(run_sql).fetchall()
    assert [r[2] for r in monthly] == [80.0, 430.0, 480.0]

    rec_sql = _bq_to_duckdb(
        (REPO_ROOT / "02_ctes_and_window_functions/03_recursive_ctes.sql").read_text()
    )
    tree = db.execute(rec_sql).fetchall()
    assert tree[-1] == (3, "Carol", 2, "Alice -> Bob -> Carol")


def test_case_studies_cohort_session_rfm(db: duckdb.DuckDBPyConnection):
    cohort_sql = _bq_to_duckdb(
        (REPO_ROOT / "06_analytics_case_studies/01_cohort_retention.sql").read_text()
    )
    cohort_rows = db.execute(cohort_sql).fetchall()
    assert (datetime(2023, 1, 1), 0, 1, 1, 1.0) in cohort_rows or (
        date(2023, 1, 1), 0, 1, 1, 1.0
    ) in cohort_rows

    sess_sql = _bq_to_duckdb(
        (REPO_ROOT / "06_analytics_case_studies/02_funnel_and_sessionization.sql").read_text()
    )
    total_s, viewed_s, cart_s, purch_s = db.execute(sess_sql).fetchone()
    assert (total_s, viewed_s, cart_s, purch_s) == (2, 2, 1, 1)

    rfm_sql = _bq_to_duckdb(
        (REPO_ROOT / "06_analytics_case_studies/03_rfm_segmentation.sql").read_text()
    )
    rfm_rows = db.execute(rfm_sql).fetchall()
    assert len(rfm_rows) == 2


def test_basics_demo_and_query_template(db: duckdb.DuckDBPyConnection):
    import importlib.util

    spec = importlib.util.spec_from_file_location(
        "sql_demo", REPO_ROOT / "00_sql_commands_basics/demo_walkthrough.py"
    )
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)

    out = mod.run_demo()
    assert [r[0] for r in out["completed_high_orders"]] == [105, 102, 101]
    assert out["customer_summary"][-1] == ("c3", "smb", 0, 0.0, "No Orders")

    tmpl_sql = _bq_to_duckdb(
        (REPO_ROOT / "00_sql_commands_basics/query_template.sql").read_text()
    )
    tmpl_rows = db.execute(tmpl_sql).fetchall()
    assert tmpl_rows[0][0] == "c2"
    assert tmpl_rows[-1] == ("c3", "smb", 0, 0.0, 3)
