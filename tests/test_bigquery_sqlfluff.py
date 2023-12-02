from pathlib import Path

import pytest
import sqlfluff

REPO_ROOT = Path(__file__).resolve().parent.parent
SQL_FILES = sorted(REPO_ROOT.glob("0[1-6]_*/**/*.sql"))


@pytest.mark.parametrize("sql_path", SQL_FILES, ids=lambda p: str(p.relative_to(REPO_ROOT)))
def test_bigquery_sql_parses_and_lints(sql_path: Path):
    sql = sql_path.read_text(encoding="utf-8")
    violations = sqlfluff.lint(sql, dialect="bigquery")
    parse_errors = [v for v in violations if v["code"] == "PRS"]
    assert parse_errors == [], f"Parse errors in {sql_path.name}: {parse_errors}"
