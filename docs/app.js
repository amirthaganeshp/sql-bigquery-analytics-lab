const t=document.getElementById('themeToggle');if(t)t.addEventListener('click',()=>{const c=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',c);try{localStorage.setItem('theme',c);}catch(e){}});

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
].map((x) => `<button type="button" class="seg-btn ${x.id==='part'?'active':''}" data-id="${x.id}">${x.lbl}</button>`).join('');
document.getElementById('winTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { winMode = b.dataset.id; renderWin(); }));

function renderWin() {
  document.getElementById('winTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === winMode));
  const byDept = {};
  const enriched = [];
  const sorted = [...SALES].sort((a, b) => (winMode === 'global' ? b.sal - a.sal : a.dept.localeCompare(b.dept) || b.sal - a.sal));
  sorted.forEach((r) => {
    const k = winMode === 'global' ? 'ALL' : r.dept;
    byDept[k] = byDept[k] || [];
    byDept[k].push(r);
    const list = byDept[k];
    const rn = list.length;
    const rank = list.findIndex((x) => x.sal === r.sal) + 1;
    const distinctSals = [...new Set(list.map((x) => x.sal))];
    const dense = distinctSals.indexOf(r.sal) + 1;
    enriched.push({ ...r, rn, rank, dense });
  });
  const rows = winMode === 'qualify' ? enriched.filter((r) => r.rn === 1) : enriched;
  document.getElementById('winTableWrap').innerHTML = `
    <table>
      <tr><th>Dept</th><th>Emp</th><th>Salary</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr>
      ${rows.map((r) => `<tr><td>${r.dept}</td><td>${r.emp}</td><td>$${r.sal}k</td><td>${r.rn}</td><td>${r.rank}</td><td>${r.dense}</td></tr>`).join('')}
    </table>
    <div class="meta-bar">Notice ties at $160k: ROW_NUMBER assigns 1,2; RANK skips to 1,1,3; DENSE_RANK keeps 1,1,2.</div>
  `;
}

let partOpt = 'both';
document.getElementById('partTabs').innerHTML = [
  { id: 'none', lbl: 'Unpartitioned' },
  { id: 'part', lbl: 'PARTITION BY date' },
  { id: 'both', lbl: 'Partition + Cluster' },
].map((x) => `<button type="button" class="seg-btn ${x.id==='both'?'active':''}" data-id="${x.id}">${x.lbl}</button>`).join('');
document.getElementById('partTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { partOpt = b.dataset.id; renderPart(); }));

function renderPart() {
  document.getElementById('partTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === partOpt));
  const stats = partOpt === 'none'
    ? { scan: '1,000 GB (100%)', cost: '~$6.25 per query', note: 'Full table scan reads all 365 days & all customers.' }
    : partOpt === 'part'
      ? { scan: '19.2 GB (1.9%)', cost: '~$0.12 per query', note: 'Date pruning reads only 7 partitions; scans every customer inside them.' }
      : { scan: '0.8 GB (0.08%)', cost: '~$0.005 per query', note: 'Partition prunes dates AND Cluster block sorting skips 95% of non-matching customer blocks!' };
  document.getElementById('partStats').innerHTML = `<strong>Bytes Scanned: ${stats.scan} (${stats.cost})</strong><span>${stats.note}</span>`;
  document.getElementById('unnestBox').innerHTML = `<strong>BigQuery ARRAY / STRUCT UNNEST:</strong> <code>SELECT order_id, item.sku FROM orders, UNNEST(line_items) AS item</code> flattens nested arrays with zero external ETL joins.`;
}

const REPO = 'https://github.com/amirthaganeshp/sql-bigquery-analytics-lab/tree/main';
const MODS = [
  ['00_sql_commands_basics', 'Execution order, bq CLI, demo_walkthrough.py, template'],
  ['01_sql_basics_and_joins', 'SAFE_DIVIDE, LEFT/INNER joins & QUALIFY'],
  ['02_ctes_and_window_functions', 'Ranking, rolling 7-day frames, LAG/LEAD, recursive CTEs'],
  ['03_bigquery_types_arrays_structs', 'STRUCT, ARRAY, UNNEST, ARRAY_AGG, JSON_VALUE'],
  ['04_partitioning_clustering_views', 'PARTITION BY, CLUSTER BY, materialized views'],
  ['05_stored_procedures_udfs_scripting', 'Procedures, SCD1/SCD2 MERGE, Dynamic SQL, UDFs'],
  ['06_analytics_case_studies', 'Cohort retention, 30-min sessionization, funnel, RFM'],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d]) => `<a class="card" href="${REPO}/${m}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

renderExec();
renderWin();
renderPart();
