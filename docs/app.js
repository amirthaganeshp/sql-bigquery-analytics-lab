const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

// --- 0. Live Step-by-Step SQL Logical Execution Order Simulator ---
const EMP_RAW = [
  { id: 1, name: 'Mia', dept: 'Eng', status: 'Active', sal: 160 },
  { id: 2, name: 'Leo', dept: 'Eng', status: 'Active', sal: 150 },
  { id: 3, name: 'Eva', dept: 'Eng', status: 'Active', sal: 140 },
  { id: 4, name: 'Raj', dept: 'Data', status: 'Active', sal: 170 },
  { id: 5, name: 'Ana', dept: 'Data', status: 'Active', sal: 150 },
  { id: 6, name: 'Sam', dept: 'HR', status: 'Active', sal: 110 },
  { id: 7, name: 'Zoe', dept: 'Sales', status: 'Inactive', sal: 120 },
  { id: 8, name: 'Max', dept: 'Eng', status: 'Inactive', sal: 130 },
];
const CLAUSES = [
  ['1. FROM', 'Loads all 8 raw rows from the employees table.'],
  ['2. WHERE', 'Filters raw rows BEFORE any grouping (keeps only matching status).'],
  ['3. GROUP BY', 'Collapses individual employee rows into department summary buckets.'],
  ['4. HAVING', 'Drops grouped department buckets below your minimum emp_count.'],
  ['5. WINDOW / OVER', 'Adds RANK() OVER (ORDER BY avg_sal DESC) without collapsing groups.'],
  ['6. QUALIFY', 'BigQuery filter: keeps only Window ranks <= 2 cleanly without a CTE!'],
  ['7. SELECT / ORDER / LIMIT', 'Projects final columns, sorts descending & caps rows via LIMIT.'],
];
let curClause = 1;

function renderExec() {
  const wVal = document.getElementById('exWhere').value;
  const havMin = Number(document.getElementById('exHav').value);
  const lim = Number(document.getElementById('exLim').value);
  document.getElementById('exHavVal').textContent = String(havMin);
  document.getElementById('exLimVal').textContent = String(lim);

  document.getElementById('execOrder').innerHTML = CLAUSES.map(([c], i) => `<button type="button" class="exec-pill ${i === curClause ? 'active' : ''}" data-i="${i}"><strong>${c}</strong></button>`).join('<span style="color:var(--muted)">→</span>');
  document.getElementById('execOrder').querySelectorAll('.exec-pill').forEach((b) => b.addEventListener('click', () => { curClause = Number(b.dataset.i); renderExec(); }));
  document.getElementById('execNote').innerHTML = `<strong>${CLAUSES[curClause][0]}:</strong> ${CLAUSES[curClause][1]}`;

  const mark = (idx) => (curClause === idx ? '   ◀ EXECUTING NOW' : '');
  document.getElementById('execSql').textContent =
`SELECT dept, emp_count, avg_sal, rnk ${mark(6)}
FROM employees                        ${mark(0)}
${wVal === 'Active' ? `WHERE status = 'Active'               ${mark(1)}\n` : `-- (WHERE bypassed: ALL statuses)     ${mark(1)}\n`}GROUP BY dept                         ${mark(2)}
HAVING COUNT(*) >= ${havMin}                  ${mark(3)}
-- WINDOW: RANK() OVER (avg_sal DESC) ${mark(4)}
QUALIFY rnk <= 2                      ${mark(5)}
ORDER BY avg_sal DESC LIMIT ${lim};       ${mark(6)}`;

  const afterWhere = wVal === 'Active' ? EMP_RAW.filter((r) => r.status === 'Active') : [...EMP_RAW];
  const groupsMap = {};
  afterWhere.forEach((r) => {
    groupsMap[r.dept] = groupsMap[r.dept] || { dept: r.dept, cnt: 0, sum: 0 };
    groupsMap[r.dept].cnt += 1;
    groupsMap[r.dept].sum += r.sal;
  });
  const grouped = Object.values(groupsMap).map((g) => ({ dept: g.dept, emp_count: g.cnt, avg_sal: Math.round(g.sum / g.cnt) }));
  const afterHav = grouped.filter((g) => g.emp_count >= havMin);
  const sortedWin = [...afterHav].sort((a, b) => b.avg_sal - a.avg_sal).map((g, i) => ({ ...g, rnk: i + 1 }));
  const afterQual = sortedWin.filter((g) => g.rnk <= 2);
  const finalRows = afterQual.slice(0, lim);

  let cols, rows, title;
  if (curClause === 0) {
    title = `Step 1 (FROM): ${EMP_RAW.length} Raw Rows`;
    cols = ['id', 'name', 'dept', 'status', 'sal'];
    rows = EMP_RAW.map((r) => [r.id, r.name, r.dept, r.status, `$${r.sal}k`]);
  } else if (curClause === 1) {
    title = `Step 2 (WHERE status='${wVal}'): ${afterWhere.length} of ${EMP_RAW.length} Rows Kept`;
    cols = ['id', 'name', 'dept', 'status', 'sal'];
    rows = afterWhere.map((r) => [r.id, r.name, r.dept, r.status, `$${r.sal}k`]);
  } else if (curClause === 2) {
    title = `Step 3 (GROUP BY dept): ${grouped.length} Department Groups`;
    cols = ['dept', 'emp_count', 'avg_sal'];
    rows = grouped.map((g) => [g.dept, g.emp_count, `$${g.avg_sal}k`]);
  } else if (curClause === 3) {
    title = `Step 4 (HAVING emp_count >= ${havMin}): ${afterHav.length} Groups Survive`;
    cols = ['dept', 'emp_count', 'avg_sal'];
    rows = afterHav.map((g) => [g.dept, g.emp_count, `$${g.avg_sal}k`]);
  } else if (curClause === 4) {
    title = `Step 5 (WINDOW RANK OVER avg_sal DESC): ${sortedWin.length} Ranked Groups`;
    cols = ['dept', 'emp_count', 'avg_sal', 'rnk'];
    rows = sortedWin.map((g) => [g.dept, g.emp_count, `$${g.avg_sal}k`, g.rnk]);
  } else if (curClause === 5) {
    title = `Step 6 (QUALIFY rnk <= 2): ${afterQual.length} Top Groups`;
    cols = ['dept', 'emp_count', 'avg_sal', 'rnk'];
    rows = afterQual.map((g) => [g.dept, g.emp_count, `$${g.avg_sal}k`, g.rnk]);
  } else {
    title = `Step 7 (SELECT + ORDER BY + LIMIT ${lim}): ${finalRows.length} Final Output Rows`;
    cols = ['dept', 'emp_count', 'avg_sal', 'rnk'];
    rows = finalRows.map((g) => [g.dept, g.emp_count, `$${g.avg_sal}k`, g.rnk]);
  }

  const headHtml = cols.map((c) => `<th>${c}</th>`).join('');
  const bodyHtml = rows.length
    ? rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${cols.length}">0 rows matched — lower HAVING threshold!</td></tr>`;
  document.getElementById('execTableWrap').innerHTML = `
    <div style="font-size:12.5px;font-weight:700;margin-bottom:4px;">Live Output <span class="badge-cnt">${title}</span></div>
    <table><tr>${headHtml}</tr>${bodyHtml}</table>`;
}

// --- 1. Core SQL Concepts & BigQuery vs Traditional SQL ---
const CORE_MODS = [
  {
    id: 'crud', lbl: '1. CRUD (INSERT/SELECT/UPDATE/DELETE)',
    svg: `<svg viewBox="0 0 880 86">
      <rect x="10" y="10" width="205" height="66" rx="8" fill="rgba(52,211,153,0.14)" stroke="var(--accent-2)"/><text x="112" y="34" text-anchor="middle" fill="var(--accent-2)" font-size="12" font-weight="800">CREATE · INSERT INTO</text><text x="112" y="56" text-anchor="middle" fill="var(--text)" font-size="10.5">Adds brand-new rows</text>
      <rect x="228" y="10" width="205" height="66" rx="8" fill="rgba(56,189,248,0.14)" stroke="var(--accent)"/><text x="330" y="34" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="800">READ · SELECT</text><text x="330" y="56" text-anchor="middle" fill="var(--text)" font-size="10.5">Retrieves filtered data</text>
      <rect x="446" y="10" width="205" height="66" rx="8" fill="rgba(251,191,36,0.14)" stroke="#fbbf24"/><text x="548" y="34" text-anchor="middle" fill="#d97706" font-size="12" font-weight="800">UPDATE · UPDATE ... SET</text><text x="548" y="56" text-anchor="middle" fill="var(--text)" font-size="10.5">Edits rows matching WHERE</text>
      <rect x="664" y="10" width="205" height="66" rx="8" fill="rgba(244,114,182,0.14)" stroke="#f472b6"/><text x="766" y="34" text-anchor="middle" fill="#f472b6" font-size="12" font-weight="800">DELETE · DELETE FROM</text><text x="766" y="56" text-anchor="middle" fill="var(--text)" font-size="10.5">Removes rows safely w/ WHERE</text>
    </svg>`,
    code: "-- Create\nINSERT INTO users (name) VALUES ('Alex');\n-- Read\nSELECT id, name FROM users;\n-- Update (always guard with WHERE!)\nUPDATE users SET name = 'Sam' WHERE id = 1;\n-- Delete\nDELETE FROM users WHERE id = 1;",
    cards: [
      ['Create (INSERT)', 'Adds new rows', 'Values align positionally with column list.'],
      ['Read (SELECT)', 'Reads without modifying', 'Combine WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.'],
      ['Update (UPDATE)', 'Modifies existing rows', 'Omitting WHERE updates EVERY row in the table!'],
      ['Delete (DELETE)', 'Removes matching rows', 'Prefer soft-delete (is_active=FALSE) in analytics.'],
    ],
  },
  {
    id: 'joins', lbl: '2. Combining Tables (INNER/LEFT/RIGHT/FULL JOIN)',
    svg: `<svg viewBox="0 0 880 96">
      <rect x="14" y="16" width="240" height="64" rx="8" fill="rgba(56,189,248,0.12)" stroke="var(--accent)"/><text x="134" y="42" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="800">customers (Left Table)</text><text x="134" y="62" text-anchor="middle" fill="var(--text)" font-size="10.5">customer_id (PRIMARY KEY) · name</text>
      <line x1="254" y1="48" x2="345" y2="48" stroke="var(--accent-2)" stroke-width="2.2"/><text x="299" y="39" text-anchor="middle" fill="var(--accent-2)" font-size="10" font-weight="700">ON PK = FK</text>
      <rect x="345" y="16" width="240" height="64" rx="8" fill="rgba(52,211,153,0.12)" stroke="var(--accent-2)"/><text x="465" y="42" text-anchor="middle" fill="var(--accent-2)" font-size="12" font-weight="800">orders (Right Table)</text><text x="465" y="62" text-anchor="middle" fill="var(--text)" font-size="10.5">order_id · customer_id (FOREIGN KEY)</text>
      <rect x="612" y="16" width="254" height="64" rx="8" fill="rgba(251,191,36,0.12)" stroke="#fbbf24"/><text x="739" y="40" text-anchor="middle" fill="#d97706" font-size="11.5" font-weight="800">INNER · LEFT · RIGHT · FULL</text><text x="739" y="60" text-anchor="middle" fill="var(--text)" font-size="10">Unmatched rows fill with NULL cleanly</text>
    </svg>`,
    code: "SELECT c.name, o.order_id, o.total\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON c.customer_id = o.customer_id;",
    cards: [
      ['INNER JOIN', 'Intersection', 'Only keys existing in BOTH tables survive.'],
      ['LEFT JOIN', 'All Left + Matches', 'All customers kept; order_id=NULL if 0 orders.'],
      ['RIGHT JOIN', 'All Right + Matches', 'All orders kept; customer=NULL if orphan.'],
      ['FULL JOIN', 'Union of Both', 'Keeps unmatched rows on BOTH sides.'],
    ],
  },
  {
    id: 'rules', lbl: '3. Data Types, Constraints & Dialects',
    svg: `<svg viewBox="0 0 880 86">
      <rect x="14" y="12" width="275" height="62" rx="8" fill="rgba(56,189,248,0.12)" stroke="var(--accent)"/><text x="151" y="36" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="800">Data Types</text><text x="151" y="56" text-anchor="middle" fill="var(--text)" font-size="10.5">INT · VARCHAR/STRING · DATE · BOOLEAN</text>
      <rect x="303" y="12" width="275" height="62" rx="8" fill="rgba(52,211,153,0.12)" stroke="var(--accent-2)"/><text x="440" y="36" text-anchor="middle" fill="var(--accent-2)" font-size="12" font-weight="800">Column Constraints</text><text x="440" y="56" text-anchor="middle" fill="var(--text)" font-size="10.5">PRIMARY KEY · NOT NULL · UNIQUE · FK</text>
      <rect x="592" y="12" width="274" height="62" rx="8" fill="rgba(251,191,36,0.12)" stroke="#fbbf24"/><text x="729" y="36" text-anchor="middle" fill="#d97706" font-size="12" font-weight="800">SQL Dialects</text><text x="729" y="56" text-anchor="middle" fill="var(--text)" font-size="10.5">Postgres · MySQL · T-SQL · SQLite · GoogleSQL</text>
    </svg>`,
    code: "CREATE TABLE accounts (\n  account_id INT PRIMARY KEY,\n  email      VARCHAR(255) NOT NULL UNIQUE,\n  is_active  BOOLEAN DEFAULT TRUE,\n  created_at DATE NOT NULL\n);",
    cards: [
      ['PRIMARY KEY', 'NOT NULL + UNIQUE', 'Uniquely identifies every row in the table.'],
      ['NOT NULL & UNIQUE', 'Data Integrity Guards', 'Blocks empty emails or accidental duplicate users.'],
      ['Column Types', 'Strict per column', 'INT, VARCHAR, DATE, BOOLEAN enforce clean schemas.'],
      ['Dialects', 'Shared ANSI core', 'BigQuery uses GoogleSQL (STRUCT/ARRAY/QUALIFY).'],
    ],
  },
  {
    id: 'bq', lbl: '4. BigQuery Hierarchy & OLTP vs OLAP',
    svg: `<svg viewBox="0 0 880 96">
      <rect x="14" y="14" width="185" height="68" rx="8" fill="rgba(56,189,248,0.12)" stroke="var(--accent)"/><text x="106" y="42" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="800">GCP Project</text><text x="106" y="62" text-anchor="middle" fill="var(--muted)" font-size="10">Billing &amp; IAM</text>
      <line x1="199" y1="48" x2="232" y2="48" stroke="var(--accent-2)" stroke-width="2"/>
      <rect x="232" y="14" width="185" height="68" rx="8" fill="rgba(52,211,153,0.12)" stroke="var(--accent-2)"/><text x="324" y="42" text-anchor="middle" fill="var(--accent-2)" font-size="12" font-weight="800">BQ Dataset</text><text x="324" y="62" text-anchor="middle" fill="var(--muted)" font-size="10">Schema Container</text>
      <line x1="417" y1="48" x2="450" y2="48" stroke="var(--accent-2)" stroke-width="2"/>
      <rect x="450" y="14" width="416" height="68" rx="8" fill="rgba(251,191,36,0.12)" stroke="#fbbf24"/><text x="658" y="38" text-anchor="middle" fill="#d97706" font-size="12" font-weight="800">Columnar Partitioned/Clustered Tables + Views</text><text x="658" y="60" text-anchor="middle" fill="var(--text)" font-size="10">Serverless Compute Slots · Pay per Bytes Scanned · STRUCT &amp; ARRAY</text>
    </svg>`,
    code: "-- BigQuery OLAP vs Traditional OLTP:\n-- 1. Columnar storage: NEVER run SELECT * on big tables!\n-- 2. Partition + Cluster instead of B-Tree indexes\n-- 3. Serverless slots scale automatically across petabytes\nSELECT user_id, total FROM `my_proj.analytics.orders`\nWHERE order_date >= '2026-01-01';",
    cards: [
      ['OLTP (Postgres/MySQL)', 'Row-oriented transactions', 'Fast single-row INSERT/UPDATE/DELETE via indexes.'],
      ['OLAP (BigQuery)', 'Columnar analytics', 'Fast aggregations across billions of rows; append-heavy.'],
      ['Decoupled Compute', 'Serverless Slots', 'Storage & query compute billed independently.'],
      ['Avoid SELECT *', 'Cut Query Cost 90%+', 'Every extra column scanned adds billed bytes in On-Demand mode!'],
    ],
  },
];
let coreId = 'crud';
function renderCore() {
  document.getElementById('coreTabs').innerHTML = CORE_MODS.map((m) => `<button type="button" class="seg-btn ${m.id === coreId ? 'active' : ''}" data-id="${m.id}">${m.lbl}</button>`).join('');
  document.getElementById('coreTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { coreId = b.dataset.id; renderCore(); }));
  const cur = CORE_MODS.find((m) => m.id === coreId);
  document.getElementById('coreSvg').innerHTML = cur.svg;
  document.getElementById('coreCode').textContent = cur.code;
  document.getElementById('coreGrid').innerHTML = cur.cards.map(([t, s, d]) => `<div class="card"><strong>${t}</strong><code>${s}</code><span>${d}</span></div>`).join('');
}

// --- 2A & 2B. Window Functions & Partition Cost ---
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
    byDept[k] = byDept[k] || []; byDept[k].push(r);
    const list = byDept[k], rn = list.length;
    const rank = list.findIndex((x) => x.sal === r.sal) + 1;
    const dense = [...new Set(list.map((x) => x.sal))].indexOf(r.sal) + 1;
    enriched.push({ ...r, rn, rank, dense });
  });
  const rows = winMode === 'qualify' ? enriched.filter((r) => r.rn === 1) : enriched;
  document.getElementById('winTableWrap').innerHTML = `<table><tr><th>Dept</th><th>Emp</th><th>Salary</th><th>ROW_NUMBER</th><th>RANK</th><th>DENSE_RANK</th></tr>${rows.map((r) => `<tr><td>${r.dept}</td><td>${r.emp}</td><td>$${r.sal}k</td><td>${r.rn}</td><td>${r.rank}</td><td>${r.dense}</td></tr>`).join('')}</table><div class="meta-bar">Ties at $160k: ROW_NUMBER=1,2; RANK=1,1,3; DENSE_RANK=1,1,2.</div>`;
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
    ? { gb: 1000, scan: '1,000 GB (100%)', cost: '~$6.25/query', note: 'Full table scan reads all 365 days & all customers.', col: '#f472b6' }
    : partOpt === 'part'
      ? { gb: 19.2, scan: '19.2 GB (1.9%)', cost: '~$0.12/query', note: 'Date pruning reads 7 days; scans all customers inside them.', col: '#fbbf24' }
      : { gb: 0.8, scan: '0.8 GB (0.08%)', cost: '~$0.005/query', note: 'Partition prunes dates AND Cluster skips non-matching customer blocks!', col: '#34d399' };
  const barW = Math.max(4, (stats.gb / 1000) * 380);
  document.getElementById('partChart').innerHTML = `<svg viewBox="0 0 420 52"><rect x="10" y="10" width="380" height="16" rx="4" fill="rgba(148,163,184,0.16)"/><rect x="10" y="10" width="${barW.toFixed(1)}" height="16" rx="4" fill="${stats.col}"/><text x="10" y="42" fill="var(--muted)" font-size="11">${stats.scan} scanned out of 1,000 GB total</text></svg>`;
  document.getElementById('partStats').innerHTML = `<strong>Bytes Scanned: ${stats.scan} (${stats.cost})</strong><span>${stats.note}</span>`;
  document.getElementById('unnestBox').innerHTML = `<strong>BigQuery ARRAY / STRUCT UNNEST:</strong> <code>SELECT order_id, item.sku FROM orders, UNNEST(line_items) AS item</code> flattens nested arrays with zero extra joins.`;
}

// --- 3A & 3B. Joins (INNER/LEFT/RIGHT/FULL/Anti/MERGE) & Sessionization ---
function renderJoin() {
  const mode = document.getElementById('joinMode').value;
  let html = '';
  if (mode === 'inner') html = `<strong>Result (INNER):</strong> Customers {1, 2} ∩ Orders → <span class="pill hit">C1 (Ord #9)</span><span class="pill hit">C2 (Ord #12)</span><br><span>Customer 3 (0 orders) &amp; Orphan Order #99 excluded.</span>`;
  else if (mode === 'left') html = `<strong>Result (LEFT):</strong> All Customers → <span class="pill hit">C1 (Ord #9)</span><span class="pill hit">C2 (Ord #12)</span><span class="pill">C3 (order_id = NULL)</span><br><span>Put right-table filters in <code>ON</code>, not <code>WHERE</code>!</span>`;
  else if (mode === 'right') html = `<strong>Result (RIGHT):</strong> All Orders → <span class="pill hit">Ord #9 (C1)</span><span class="pill hit">Ord #12 (C2)</span><span class="pill">Ord #99 (customer = NULL)</span><br><span>Keeps every right-table row even if customer_id is missing.</span>`;
  else if (mode === 'full') html = `<strong>Result (FULL OUTER):</strong> Union of Both → <span class="pill hit">C1 (Ord #9)</span><span class="pill hit">C2 (Ord #12)</span><span class="pill">C3 (Ord=NULL)</span><span class="pill">Ord #99 (Cust=NULL)</span><br><span>Great for data reconciliation audits across two systems!</span>`;
  else if (mode === 'anti') html = `<strong>Result (Anti-Join):</strong> <code>WHERE o.order_id IS NULL</code> → <span class="pill hit">C3 (Zero-Order Customer)</span><br><span>Safe alternative to <code>NOT IN</code> when NULLs exist.</span>`;
  else html = `<strong>MERGE INTO dim_customer (SCD2):</strong><br><span class="pill">Matched &amp; Changed: valid_to=NOW(), is_current=FALSE</span><span class="pill hit">Insert New Row: is_current=TRUE</span>`;
  document.getElementById('joinStage').innerHTML = html;
}

const CLICKS = [{ t: 0, lbl: 'view' }, { t: 6, lbl: 'click' }, { t: 18, lbl: 'cart' }, { t: 54, lbl: 'view' }, { t: 62, lbl: 'buy' }, { t: 105, lbl: 'help' }];
function renderSessionTimeline() {
  const gapLim = Number(document.getElementById('sessGap').value);
  document.getElementById('sessGapVal').textContent = `${gapLim} min`;
  let sess = 0;
  const cols = ['#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa'];
  const pts = CLICKS.map((c, i) => { if (i === 0 || c.t - CLICKS[i - 1].t > gapLim) sess++; return { ...c, sess }; });
  const sx = (m) => 24 + (m / 115) * 395;
  const svgPts = pts.map((p) => `<circle cx="${sx(p.t).toFixed(1)}" cy="44" r="7" fill="${cols[(p.sess - 1) % cols.length]}"/><text x="${sx(p.t).toFixed(1)}" y="24" text-anchor="middle" fill="var(--text)" font-size="10">S${p.sess}:${p.lbl}</text><text x="${sx(p.t).toFixed(1)}" y="68" text-anchor="middle" fill="var(--muted)" font-size="9.5">${p.t}m</text>`).join('');
  document.getElementById('sessChart').innerHTML = `<svg viewBox="0 0 440 82"><line x1="20" y1="44" x2="420" y2="44" stroke="rgba(148,163,184,0.35)" stroke-width="2"/>${svgPts}</svg>`;
  document.getElementById('sessMeta').innerHTML = `<strong>Detected Sessions (${sess}):</strong> Gap rule <code>TIMESTAMP_DIFF &gt; ${gapLim}m</code> splits gaps of 36m &amp; 43m cleanly.`;
}

// --- 4. Copy-Paste BigQuery Public Datasets Lab ---
const BQ_PUB = [
  {
    id: 'usa', lbl: '1. USA Names (Clauses)',
    sql: "-- Paste directly into BigQuery Console (Free Sandbox!)\nSELECT\n  name,\n  gender,\n  SUM(number) AS total_births\nFROM `bigquery-public-data.usa_names.usa_1910_current`\nWHERE year >= 2010\nGROUP BY name, gender\nHAVING SUM(number) > 100000\nORDER BY total_births DESC\nLIMIT 5;",
    cols: ['name', 'gender', 'total_births'],
    rows: [['Liam', 'M', '243,800+'], ['Noah', 'M', '240,100+'], ['Emma', 'F', '229,400+'], ['Olivia', 'F', '226,900+']],
    note: 'Demonstrates WHERE → GROUP BY → HAVING → ORDER BY → LIMIT over millions of Census rows.',
  },
  {
    id: 'bike', lbl: '2. Austin Bikeshare (QUALIFY)',
    sql: "-- Top starting bikeshare station each year via BigQuery QUALIFY\nSELECT\n  EXTRACT(YEAR FROM start_time) AS trip_year,\n  start_station_name,\n  COUNT(*) AS total_trips,\n  ROW_NUMBER() OVER (\n    PARTITION BY EXTRACT(YEAR FROM start_time)\n    ORDER BY COUNT(*) DESC\n  ) AS yearly_rank\nFROM `bigquery-public-data.austin_bikeshare.bikeshare_trips`\nWHERE start_station_name IS NOT NULL\nGROUP BY trip_year, start_station_name\nQUALIFY yearly_rank <= 2\nORDER BY trip_year DESC, yearly_rank ASC;",
    cols: ['trip_year', 'start_station_name', 'total_trips', 'yearly_rank'],
    rows: [['2023', '21st & Speedway @PCL', '28,400+', '1'], ['2023', 'Dean Keeton & Speedway', '19,900+', '2']],
    note: 'BigQuery QUALIFY filters ROW_NUMBER() directly without wrapping inside a messy CTE!',
  },
  {
    id: 'so', lbl: '3. StackOverflow (UNNEST + Partition)',
    sql: "-- Flatten pipe-delimited question tags via UNNEST(SPLIT(...))\nSELECT\n  tag,\n  COUNT(*) AS question_count\nFROM `bigquery-public-data.stackoverflow.posts_questions`,\n  UNNEST(SPLIT(tags, '|')) AS tag\nWHERE creation_date >= '2022-01-01'\nGROUP BY tag\nORDER BY question_count DESC\nLIMIT 5;",
    cols: ['tag', 'question_count'],
    rows: [['python', '240,000+'], ['javascript', '165,000+'], ['reactjs', '85,000+'], ['sql', '55,000+']],
    note: 'Always filter creation_date & avoid SELECT * to keep bytes scanned super low!',
  },
  {
    id: 'ecom', lbl: '4. TheLook E-Commerce (JOIN)',
    sql: "-- Join orders + order_items on order_id (PK = FK)\nSELECT\n  o.status,\n  COUNT(DISTINCT o.order_id) AS order_count,\n  ROUND(SUM(oi.sale_price), 2) AS total_revenue\nFROM `bigquery-public-data.thelook_ecommerce.orders` AS o\nINNER JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON o.order_id = oi.order_id\nGROUP BY o.status\nORDER BY total_revenue DESC;",
    cols: ['status', 'order_count', 'total_revenue'],
    rows: [['Complete', '31,000+', '$2,680,000+'], ['Shipped', '37,000+', '$3,210,000+'], ['Cancelled', '18,000+', '$1,540,000+']],
    note: 'Shows real PK/FK INNER JOIN aggregation on Google’s synthetic retail dataset.',
  },
];
let bqPubId = 'usa';
function renderBqPub() {
  document.getElementById('bqPubTabs').innerHTML = BQ_PUB.map((q) => `<button type="button" class="seg-btn ${q.id === bqPubId ? 'active' : ''}" data-id="${q.id}">${q.lbl}</button>`).join('');
  document.getElementById('bqPubTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { bqPubId = b.dataset.id; renderBqPub(); }));
  const cur = BQ_PUB.find((q) => q.id === bqPubId);
  document.getElementById('bqPubSql').textContent = cur.sql;
  document.getElementById('bqPubPreview').innerHTML = `
    <div style="font-size:12.5px;font-weight:700;margin-bottom:4px;">Expected BigQuery Console Preview</div>
    <table><tr>${cur.cols.map((c) => `<th>${c}</th>`).join('')}</tr>${cur.rows.map((r) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>
    <div class="meta-bar">${cur.note}</div>`;
}

const REPO = 'https://github.com/amirthaganeshp/sql-bigquery-analytics-lab/tree/main';
const BLOB = 'https://github.com/amirthaganeshp/sql-bigquery-analytics-lab/blob/main';
const MODS = [
  ['00.1 · Core SQL (CRUD, Joins & Rules)', 'INSERT/SELECT/UPDATE/DELETE, Clauses, INNER/LEFT/RIGHT/FULL JOIN & Constraints', `${BLOB}/00_sql_commands_basics/01_core_sql_crud_clauses_joins_and_constraints.md`],
  ['00.2 · BigQuery & Public Datasets', 'Project→Dataset→Table hierarchy, OLTP vs OLAP & copy-paste bigquery-public-data SQL', `${BLOB}/00_sql_commands_basics/02_bigquery_fundamentals_and_public_datasets.md`],
  ['01_sql_basics_and_joins', '2 .md guides + SQL: SAFE_DIVIDE, LEFT/Anti-join & QUALIFY', `${REPO}/01_sql_basics_and_joins`],
  ['02_ctes_and_window_functions', '2 .md guides + SQL: Ranking, rolling 7-day frames, LAG/LEAD, recursive CTEs', `${REPO}/02_ctes_and_window_functions`],
  ['03_bigquery_types_arrays_structs', '2 .md guides + SQL: STRUCT, ARRAY, UNNEST, ARRAY_AGG, JSON_VALUE', `${REPO}/03_bigquery_types_arrays_structs`],
  ['04_partitioning_clustering_views', '2 .md guides + SQL: PARTITION BY, CLUSTER BY, materialized views', `${REPO}/04_partitioning_clustering_views`],
  ['05_stored_procedures_udfs_scripting', '2 .md guides + SQL: SCD1/SCD2 MERGE, Dynamic SQL, UDFs/TVFs', `${REPO}/05_stored_procedures_udfs_scripting`],
  ['06_analytics_case_studies', '2 .md guides + SQL: Cohort retention, 30-min sessionization, funnel, RFM', `${REPO}/06_analytics_case_studies`],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d, url]) => `<a class="card" href="${url}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

['exWhere', 'exHav', 'exLim'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderExec);
  document.getElementById(id).addEventListener('change', renderExec);
});
document.getElementById('joinMode').addEventListener('change', renderJoin);
document.getElementById('sessGap').addEventListener('input', renderSessionTimeline);

renderExec();
renderCore();
renderWin();
renderPart();
renderJoin();
renderSessionTimeline();
renderBqPub();
