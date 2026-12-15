# 06.2 · 30-Minute Sessionization & Funnel Conversion ([`02_funnel_and_sessionization.sql`](02_funnel_and_sessionization.sql))

## What It Means & Why We Need It
Raw clickstreams emit timestamps (`10:00`, `10:04`, `10:52`, `10:58`) without session IDs! Using a 3-step Window CTE (`LAG → gap flag → cumulative SUM`), SQL turns raw click logs into crisp **30-minute inactivity sessions** and accurate funnel rates (`view → add_to_cart → purchase`).

---

## 1. Visual 3-Step Sessionization Pipeline

```text
User A Clicks:   10:00       10:04       10:52 (gap=48m > 30m!)   10:58 (gap=6m)
                    │           │           │                       │
1. LAG(ts):       NULL        10:00       10:04                   10:52
2. is_new (>30m):  1           0           1                       0
3. SUM() OVER:     1           1           2                       2   ◀── Session ID!
                   └─ Session 1 ─┘         └───── Session 2 ──────┘
```

```mermaid
flowchart LR
  S1["1. LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts)"] --> S2["2. Flag 1 if prev_ts IS NULL OR TIMESTAMP_DIFF > 30"]
  S2 --> S3["3. Running SUM(is_new_session) OVER (ROWS UNBOUNDED PRECEDING TO CURRENT ROW)"]
  S3 --> S4["4. COUNT(DISTINCT session_key) per Funnel Stage"]
```

> **Funnel Accuracy Rule:** Always count **`COUNT(DISTINCT IF(event_name = 'purchase', session_key, NULL))`** (distinct *sessions* or *users*), never raw event counts—otherwise someone clicking "Add to Cart" 5 times in one session inflates conversion above `100%`!
