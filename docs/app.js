const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

const CLAUSES = [
  ['1. FROM / JOIN', 'Loads base tables & resolves join conditions (plus UNNEST arrays).'],
  ['2. WHERE', 'Filters raw rows BEFORE grouping (cannot reference aggregates or window functions).'],
  ['3. GROUP BY', 'Collapses rows into group buckets per key.'],
  ['4. HAVING', 'Filters grouped buckets (e.g. HAVING COUNT(*) > 5).'],
  ['5. WINDOW / OVER', 'Computes ROW_NUMBER, RANK, LAG without collapsing rows.'],
  ['6. QUALIFY', 'BigQuery superpower: filters window outputs directly without a CTE!'],
  ['7. SELECT / ORDER / LIMIT', 'Projects final columns, sorts result, truncates top rows.'],
];
let curClause = 5;
function renderExec() {
  document.getElementById('execOrder').innerHTML = CLAUSES.map(([c], i) => `<button type="button" class="exec-pill ${i === curClause ? 'active' : ''}" data-i="${i}"><strong>${c}</strong></button>`).join('<span style="color:var(--muted)">→</span>');
  document.getElementById('execOrder').querySelectorAll('.exec-pill').forEach((b) => b.addEventListener('click', () => { curClause = Number(b.dataset.i); renderExec(); }));
  document.getElementById('execNote').textContent = `${CLAUSES[curClause][0]}: ${CLAUSES[curClause][1]}`;
}

const SALES = [
  { dept: 'Eng', emp: 'Mia', sal: 160 },
  { dept: 'Eng', emp: 'Leo', sal: 160 },
  { dept: 'Eng', emp: 'Eva', sal: 140 },
  { dept: 'Data', emp: 'Raj', sal: 175 },
  { dept: 'Data', emp: 'Ana', sal: 150 },
];
let winMode = 'part';
document.getElementById('winTabs').innerHTML = [
  { id: 'part', lbl: 'PARTITION BY dept' },
  { id: 'global', lbl: 'Global ORDER BY' },
  { id: 'qualify', lbl: 'QUALIFY rn = 1' },
].map((x) => `<button type="button" class="seg-btn ${x.id === 'part' ? 'active' : ''}" data-id="${x.id}">${x.lbl}</button>`).join('');
document.getElementById('winTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { winMode = b.dataset.id; renderWin(); }));

function renderWin() {
  document.getElementById('winTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === winMode));
  const byDept = {}, enriched = [];
  const sorted = [...SALES].sort((a, b) => (winMode === 'global' ? b.sal - a.sal : a.dept.localeCompare(b.dept) || b.sal - a.sal));
  sorted.forEach((r) => {
    const k = winMode === 'global' ? 'ALL' : r.dept;
    byDept[k] = byDept[k] || [];
    byDept[k].push(r);
    const list = byDept[k], rn = list.length;
    const rank = list.findIndex((x) => x.sal === r.sal) + 1;
    const dense = [...new Set(list.map((x) => x.sal))].indexOf(r.sal) + 1;
    enriched.push({ ...r, rn, rank, dense });
  });
  const rows = winMode === 'qualify' ? enriched.filter((r) => r.rn === 1) : enriched;
  document.getElementById('winTableWrap').innerHTML = `
    <table>
      <tr><th>Dept</th><th>Emp</th><th>Salary</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr>
      ${rows.map((r) => `<tr><td>${r.dept}</td><td>${r.emp}</td><td>$${r.sal}k</td><td>${r.rn}</td><td>${r.rank}</td><td>${r.dense}</td></tr>`).join('')}
    </table>
    <div class="meta-bar">Ties at $160k: ROW_NUMBER assigns 1,2; RANK skips to 1,1,3; DENSE_RANK keeps 1,1,2.</div>
  `;
}

let partOpt = 'both';
document.getElementById('partTabs').innerHTML = [
  { id: 'none', lbl: 'Unpartitioned' },
  { id: 'part', lbl: 'PARTITION BY date' },
  { id: 'both', lbl: 'Partition + Cluster' },
].map((x) => `<button type="button" class="seg-btn ${x.id === 'both' ? 'active' : ''}" data-id="${x.id}">${x.lbl}</button>`).join('');
document.getElementById('partTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { partOpt = b.dataset.id; renderPart(); }));

function renderPart() {
  document.getElementById('partTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === partOpt));
  const stats = partOpt === 'none'
    ? { gb: 1000, pct: 100, scan: '1,000 GB (100%)', cost: '~$6.25/query', note: 'Full table scan reads all 365 days & all customers.', col: '#f472b6' }
    : partOpt === 'part'
      ? { gb: 19.2, pct: 1.9, scan: '19.2 GB (1.9%)', cost: '~$0.12/query', note: 'Date pruning reads only 7 partitions; scans every customer inside them.', col: '#fbbf24' }
      : { gb: 0.8, pct: 0.08, scan: '0.8 GB (0.08%)', cost: '~$0.005/query', note: 'Partition prunes dates AND Cluster blocks skip 95% of non-matching customer blocks!', col: '#34d399' };
  const barW = Math.max(4, (stats.gb / 1000) * 380);
  document.getElementById('partChart').innerHTML = `<svg viewBox="0 0 420 52">
    <rect x="10" y="10" width="380" height="16" rx="4" fill="rgba(148,163,184,0.16)"/>
    <rect x="10" y="10" width="${barW.toFixed(1)}" height="16" rx="4" fill="${stats.col}"/>
    <text x="10" y="42" fill="#94a3b8" font-size="11">${stats.scan} scanned out of 1,000 GB total</text>
  </svg>`;
  document.getElementById('partStats').innerHTML = `<strong>Bytes Scanned: ${stats.scan} (${stats.cost})</strong><span>${stats.note}</span>`;
  document.getElementById('unnestBox').innerHTML = `<strong>BigQuery ARRAY / STRUCT UNNEST:</strong> <code>SELECT order_id, item.sku FROM orders, UNNEST(line_items) AS item</code> flattens arrays in memory with zero external shuffle.`;
}

function renderJoin() {
  const mode = document.getElementById('joinMode').value;
  let html = '';
  if (mode === 'inner') {
    html = `<strong>Result:</strong> Customers {1, 2} × Orders → <span class="pill hit">C1 (Ord #9)</span><span class="pill hit">C2 (Ord #12)</span><br><span>Customer 3 (zero orders) is excluded.</span>`;
  } else if (mode === 'left') {
    html = `<strong>Result:</strong> All Customers → <span class="pill hit">C1 (Ord #9)</span><span class="pill hit">C2 (Ord #12)</span><span class="pill">C3 (order_id = NULL)</span><br><span>Filter right-table predicates inside <code>ON</code>, not <code>WHERE</code>!</span>`;
  } else if (mode === 'anti') {
    html = `<strong>Result:</strong> <code>WHERE o.order_id IS NULL</code> → <span class="pill hit">C3 (Inactive / Zero Orders)</span><br><span>Safe alternative to <code>NOT IN</code> when NULLs exist!</span>`;
  } else {
    html = `<strong>MERGE INTO dim_customer (SCD2):</strong><br><span class="pill">Matched &amp; Changed: valid_to=NOW(), is_current=FALSE</span><span class="pill hit">New Current Row: valid_from=NOW(), is_current=TRUE</span>`;
  }
  document.getElementById('joinStage').innerHTML = html;
}

const CLICKS = [
  { t: 0, lbl: 'view' },
  { t: 6, lbl: 'click' },
  { t: 18, lbl: 'cart' },
  { t: 54, lbl: 'view' },
  { t: 62, lbl: 'buy' },
  { t: 105, lbl: 'help' },
];
function renderSessionTimeline() {
  const gapLim = Number(document.getElementById('sessGap').value);
  document.getElementById('sessGapVal').textContent = `${gapLim} min`;
  let sess = 0;
  const cols = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa'];
  const pts = CLICKS.map((c, i) => {
    const gap = i === 0 ? 999 : c.t - CLICKS[i - 1].t;
    if (gap > gapLim) sess++;
    return { ...c, sess, gap };
  });
  const sx = (m) => 24 + (m / 115) * 395;
  const svgPts = pts.map((p) => `<circle cx="${sx(p.t).toFixed(1)}" cy="44" r="7" fill="${cols[(p.sess - 1) % cols.length]}"/><text x="${sx(p.t).toFixed(1)}" y="24" text-anchor="middle" fill="#e2e8f0" font-size="10">S${p.sess}:${p.lbl}</text><text x="${sx(p.t).toFixed(1)}" y="68" text-anchor="middle" fill="#94a3b8" font-size="9.5">${p.t}m</text>`).join('');
  document.getElementById('sessChart').innerHTML = `<svg viewBox="0 0 440 82"><line x1="20" y1="44" x2="420" y2="44" stroke="rgba(148,163,184,0.35)" stroke-width="2"/>${svgPts}</svg>`;
  document.getElementById('sessMeta').innerHTML = `<strong>Detected Sessions (${sess}):</strong> Gap rule <code>TIMESTAMP_DIFF &gt; ${gapLim}m</code> splits gaps of 36m &amp; 43m cleanly.`;
}

const REPO = 'https://github.com/amirthaganeshp/sql-bigquery-analytics-lab/tree/main';
const MODS = [
  ['00_sql_commands_basics', 'README + demo_walkthrough.py: Execution order, bq CLI, template'],
  ['01_sql_basics_and_joins', '2 .md guides + SQL: SAFE_DIVIDE, LEFT/Anti-join & QUALIFY'],
  ['02_ctes_and_window_functions', '2 .md guides + SQL: Ranking, rolling 7-day frames, LAG/LEAD, recursive CTEs'],
  ['03_bigquery_types_arrays_structs', '2 .md guides + SQL: STRUCT, ARRAY, UNNEST, ARRAY_AGG, JSON_VALUE'],
  ['04_partitioning_clustering_views', '2 .md guides + SQL: PARTITION BY, CLUSTER BY, materialized views'],
  ['05_stored_procedures_udfs_scripting', '2 .md guides + SQL: SCD1/SCD2 MERGE, Dynamic SQL, UDFs/TVFs'],
  ['06_analytics_case_studies', '2 .md guides + SQL: Cohort retention, 30-min sessionization, funnel, RFM'],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d]) => `<a class="card" href="${REPO}/${m}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

document.getElementById('joinMode').addEventListener('change', renderJoin);
document.getElementById('joinMode').addEventListener('input', renderJoin);
document.getElementById('sessGap').addEventListener('input', renderSessionTimeline);

renderExec();
renderWin();
renderPart();
renderJoin();
renderSessionTimeline();
