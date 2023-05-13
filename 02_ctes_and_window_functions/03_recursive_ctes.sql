-- Module 02: Recursive CTEs for org hierarchy traversal and integer/date sequences

WITH RECURSIVE org_tree AS (
  SELECT
    employee_id,
    manager_id,
    employee_name,
    0 AS depth,
    CAST(employee_name AS STRING) AS org_path
  FROM analytics.employees
  WHERE manager_id IS NULL

  UNION ALL

  SELECT
    e.employee_id,
    e.manager_id,
    e.employee_name,
    t.depth + 1 AS depth,
    CONCAT(t.org_path, ' -> ', e.employee_name) AS org_path
  FROM analytics.employees AS e
  INNER JOIN org_tree AS t
    ON e.manager_id = t.employee_id
  WHERE t.depth < 10
)

SELECT
  employee_id,
  employee_name,
  depth,
  org_path
FROM org_tree
ORDER BY depth, employee_id;
