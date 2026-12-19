# 00.1 · Core SQL Concepts: CRUD, Clauses, Joins, Types & Constraints

**SQL (Structured Query Language)** is the standard language for storing, retrieving, updating, and managing data inside relational databases—think of a database as **connected spreadsheets (tables)** where rows are records and columns are attributes.

---

## 1. Core Data Operations (CRUD)

| Operation | SQL Command | Purpose | Runnable Example |
|---|---|---|---|
| **Create** | `INSERT INTO` | Adds new rows | `INSERT INTO users (name, dept) VALUES ('Alex', 'Eng');` |
| **Read** | `SELECT` | Retrieves rows & columns | `SELECT name, dept FROM users;` |
| **Update** | `UPDATE` | Modifies existing rows (`ALWAYS include WHERE!`) | `UPDATE users SET name = 'Sam' WHERE id = 1;` |
| **Delete** | `DELETE` | Removes rows (`ALWAYS include WHERE!`) | `DELETE FROM users WHERE id = 1;` |

---

## 2. Essential Query Clauses & Logical Execution Order

You *write* `SELECT` first, but the database engine *executes* clauses in this exact order:
`FROM` → `WHERE` → `GROUP BY` → `HAVING` → `WINDOW / OVER` → `QUALIFY` → `SELECT` → `ORDER BY` → `LIMIT`

- **`WHERE`:** Filters raw rows *before* grouping (`=`, `>`, `<`, `LIKE`, `IN`, `BETWEEN`).
- **`GROUP BY`:** Collapses rows with matching keys into summary buckets (`COUNT()`, `SUM()`, `AVG()`, `MIN()`, `MAX()`).
- **`HAVING`:** Filters those grouped summary buckets (`HAVING COUNT(*) > 5`).
- **`ORDER BY`:** Sorts final rows (`ASC` or `DESC`).
- **`LIMIT` / `TOP`:** Caps maximum rows returned.

```sql
SELECT
  department,
  COUNT(*) AS employee_count
FROM employees
WHERE status = 'Active'
GROUP BY department
HAVING COUNT(*) > 5
ORDER BY employee_count DESC
LIMIT 10;
```

---

## 3. Combining Tables (`JOIN` via Primary Key ↔ Foreign Key)

```mermaid
flowchart LR
  C["customers\n(customer_id PK, name)"] -- "INNER: Matches only\nLEFT: All customers + matches\nRIGHT: All orders + matches\nFULL: Union of both" --> O["orders\n(order_id PK, customer_id FK, total)"]
```

| Join Type | What Survives in Output? | Missing Side Value |
|---|---|---|
| **`INNER JOIN`** | Only rows matching in **both** tables | None (unmatched dropped) |
| **`LEFT JOIN`** | **All** left rows + matching right rows | `NULL` on right |
| **`RIGHT JOIN`** | **All** right rows + matching left rows | `NULL` on left |
| **`FULL JOIN`** | **All** rows from both tables, matched where possible | `NULL` on either missing side |

---

## 4. Database Structure, Data Types, Constraints & Dialects

- **Data Types:** `INT` (whole numbers), `VARCHAR` / `STRING` (text), `DATE` / `TIMESTAMP`, `BOOLEAN` (`TRUE`/`FALSE`), `NUMERIC` (exact money).
- **Constraints:** `NOT NULL` (cannot be blank), `UNIQUE` (no duplicate values), `PRIMARY KEY` (`NOT NULL + UNIQUE` row identifier), `FOREIGN KEY` (links to another table's Primary Key).
- **SQL Dialects:** Standard SQL works everywhere, with minor engine additions across **PostgreSQL**, **MySQL**, **SQL Server (T-SQL)**, **SQLite**, and **Google BigQuery (GoogleSQL)**.
