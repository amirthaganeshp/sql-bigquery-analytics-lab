# 02.1 · Ranking Tie-Breakers: `ROW_NUMBER` vs `RANK` vs `DENSE_RANK`

## What It Means & Why We Need It
`GROUP BY` collapses 100 rows into 1 summary row. **Window functions (`OVER (...)`)** keep all 100 rows intact while numbering, ranking, or comparing each row against its group peers (`PARTITION BY`). Knowing how ties behave prevents off-by-one bugs in leaderboards and deduplication!

---

## 1. Visual Tie Comparison Table (`Salaries = [160, 160, 140]`)

| Employee | Salary | `ROW_NUMBER()` | `RANK()` | `DENSE_RANK()` | Use Case |
|---|---|---|---|---|---|
| **Mia** | `$160k` | `1` | `1` | `1` | Deterministic **Dedup** (`= 1`) |
| **Leo** | `$160k` | `2` (arbitrary unless tie-breaker column!) | `1` (tie) | `1` (tie) | **Competition Ranking** (Gold, Gold, Bronze → skips `2`) |
| **Eva** | `$140k` | `3` | **`3`** (gap!) | **`2`** (no gap!) | **Dense Tiers** (keep Top 3 distinct salary tiers!) |

> **Best Practice:** Always include a unique tie-breaker column inside `ORDER BY` when using `ROW_NUMBER()` (e.g., `ORDER BY updated_at DESC, event_id DESC`) so repeated runs pick the exact same winner!

```sql
-- Top-2 salaries per department keeping ties via DENSE_RANK
SELECT dept, emp, salary
FROM employees
QUALIFY DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) <= 2;
```
