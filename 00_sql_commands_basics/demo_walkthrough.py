"""Runnable SQL basics walkthrough executing queries on dummy CSV files via DuckDB."""

from __future__ import annotations

from pathlib import Path

import duckdb

DEMO_DIR = Path(__file__).resolve().parent / "demo_data"


def run_demo() -> dict[str, list[tuple[object, ...]]]:
    """Load dummy CSVs into an in-memory DuckDB database and run beginner SQL steps."""
    conn = duckdb.connect(":memory:")
    cust_csv = (DEMO_DIR / "customers.csv").as_posix()
    ord_csv = (DEMO_DIR / "orders.csv").as_posix()

    conn.execute(f"CREATE TABLE customers AS SELECT * FROM read_csv_auto('{cust_csv}');")
    conn.execute(f"CREATE TABLE orders AS SELECT * FROM read_csv_auto('{ord_csv}');")

    results: dict[str, list[tuple[object, ...]]] = {}

    # 1. Basic SELECT + WHERE + ORDER BY
    results["completed_high_orders"] = conn.execute(
        """
        SELECT order_id, customer_id, amount_usd
        FROM orders
        WHERE status = 'completed' AND amount_usd >= 100
        ORDER BY amount_usd DESC;
        """
    ).fetchall()

    # 2. GROUP BY + HAVING
    results["segment_counts"] = conn.execute(
        """
        SELECT segment, COUNT(*) AS customer_count
        FROM customers
        GROUP BY segment
        HAVING COUNT(*) >= 1
        ORDER BY customer_count DESC, segment;
        """
    ).fetchall()

    # 3. LEFT JOIN + COALESCE + CASE WHEN
    results["customer_summary"] = conn.execute(
        """
        SELECT
          c.customer_id,
          c.segment,
          COUNT(o.order_id) AS completed_orders,
          COALESCE(SUM(o.amount_usd), 0.0) AS revenue,
          CASE
            WHEN COALESCE(SUM(o.amount_usd), 0.0) >= 200 THEN 'VIP'
            WHEN COALESCE(SUM(o.amount_usd), 0.0) > 0 THEN 'Active'
            ELSE 'No Orders'
          END AS tier
        FROM customers AS c
        LEFT JOIN orders AS o
          ON c.customer_id = o.customer_id AND o.status = 'completed'
        GROUP BY c.customer_id, c.segment
        ORDER BY revenue DESC, c.customer_id;
        """
    ).fetchall()

    return results


def main() -> int:
    for section, rows in run_demo().items():
        print(f"=== {section} ===")
        for row in rows:
            print(" ", row)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
