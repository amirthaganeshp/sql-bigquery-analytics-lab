# 00.2 · BigQuery Fundamentals, OLTP vs OLAP & Copy-Paste Public Queries

**[Google BigQuery](https://cloud.google.com/bigquery)** is a serverless cloud data warehouse built to scan terabytes to petabytes in seconds using **GoogleSQL**.

---

## 1. BigQuery Core Architecture

```mermaid
flowchart LR
  PRJ["GCP Project\n(Billing & IAM)"] --> DS["BigQuery Dataset\n(Container)"]
  DS --> TBL["Tables & Views\n(Columnar + Partitioned + Clustered)"]
  TBL --> ENG["Serverless Slots\n(Separates Storage from Compute)"]
```

1. **Resource Hierarchy:** `Project` (billing/IAM) → `Dataset` (schema container) → `Tables` & `Views`.
2. **Serverless Slots:** Zero servers, indexes, or vacuuming to manage—BigQuery scales compute slots automatically.
3. **Storage vs Compute Pricing:** Pay separately for stored GB and bytes scanned (**On-Demand** per TiB scanned, or reserved **Capacity Slots**).
4. **Partitioning & Clustering:** Divide tables into date slices (`PARTITION BY DATE(...)`) and sort blocks (`CLUSTER BY customer_id`) to prune >95% of scanned bytes!
5. **Nested `STRUCT` & `ARRAY`:** Store child line-items right inside parent rows to skip expensive multi-table `JOIN` shuffles.

---

## 2. BigQuery (OLAP) vs Traditional SQL Databases (OLTP)

| Feature | Traditional SQL (`PostgreSQL`, `MySQL`, `SQL Server`) | Google BigQuery (`OLAP`) |
|---|---|---|
| **Primary Workload** | Transactional (frequent small reads/writes) | Analytical (billions of rows aggregated fast) |
| **Storage Format** | **Row-oriented** (fast single-row lookup/edit) | **Columnar** (fast scans on selected columns) |
| **Data Modification** | Frequent `INSERT`, `UPDATE`, `DELETE` | Append-heavy bulk loads & streaming inserts |
| **Performance Tuning** | Primary Keys, Foreign Keys & B-Tree Indexes | **Partitioning**, **Clustering** & nested `ARRAY`/`STRUCT` |
| **Query Cost Best Practice** | `SELECT *` common for 1 row | **Avoid `SELECT *`!** Select only needed columns to cut query cost |

---

## 3. Ready-to-Paste Public BigQuery Queries (`bigquery-public-data`)

Paste any query directly into the **[BigQuery Console](https://console.cloud.google.com/bigquery)** (free sandbox tier works—no credit card needed!):

### Query A — Essential Clauses (`WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`)
```sql
-- Top popular US names since 2010 using bigquery-public-data
SELECT
  name,
  gender,
  SUM(number) AS total_births
FROM `bigquery-public-data.usa_names.usa_1910_current`
WHERE year >= 2010
GROUP BY name, gender
HAVING SUM(number) > 100000
ORDER BY total_births DESC
LIMIT 10;
```

### Query B — Window Function + BigQuery `QUALIFY` (`Top Station Per Year`)
```sql
-- Top bikeshare starting station each year (zero outer CTE needed thanks to QUALIFY!)
SELECT
  EXTRACT(YEAR FROM start_time) AS trip_year,
  start_station_name,
  COUNT(*) AS total_trips,
  ROW_NUMBER() OVER (
    PARTITION BY EXTRACT(YEAR FROM start_time)
    ORDER BY COUNT(*) DESC
  ) AS yearly_rank
FROM `bigquery-public-data.austin_bikeshare.bikeshare_trips`
WHERE start_station_name IS NOT NULL
GROUP BY trip_year, start_station_name
QUALIFY yearly_rank <= 3
ORDER BY trip_year DESC, yearly_rank ASC;
```

### Query C — Nested Tags `UNNEST` (`StackOverflow Public Dataset`)
```sql
-- Flatten pipe-separated tags into rows cleanly with UNNEST(SPLIT(...))
SELECT
  tag,
  COUNT(*) AS question_count
FROM `bigquery-public-data.stackoverflow.posts_questions`,
  UNNEST(SPLIT(tags, '|')) AS tag
WHERE creation_date >= '2022-01-01'
GROUP BY tag
ORDER BY question_count DESC
LIMIT 10;
```

### Query D — Multi-Table `JOIN` (`TheLook E-Commerce`)
```sql
-- Reconnect Orders + Order Items by PK/FK to compute revenue by status
SELECT
  o.status,
  COUNT(DISTINCT o.order_id) AS order_count,
  ROUND(SUM(oi.sale_price), 2) AS total_revenue
FROM `bigquery-public-data.thelook_ecommerce.orders` AS o
INNER JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi
  ON o.order_id = oi.order_id
GROUP BY o.status
ORDER BY total_revenue DESC;
```
