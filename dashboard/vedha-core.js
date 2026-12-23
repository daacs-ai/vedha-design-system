(function () {
function planRows(p) {
const pl = p.plan || {}, sit = p.situation || {}, sc = p.scope || {}, ra = sc.read_as || {}, pv = p.preview || {};
const rows = [{ kind: 'meta', stage: 'plan', title: pl.title || null, subtitle: sit.who || null,
badge: sit.analytical_scenario ? String(sit.analytical_scenario) : null, period: pl.period || null,
decision: sit.decision || null, tie_out: sc.tie_out || null, read_period: ra.period || null,
compared_with: ra.compared_with || null, normal_note: ra.normal_note || null, stop_rule: p.stop_rule || null,
preview_title: pv.title || null, last_label: pv.last_label || null,
next: (p.waiting && p.waiting.plan) || null }];
(sit.options || []).forEach((o, i) => rows.push({ kind: 'poption', i: i, label: String(o) }));
let n = 0;
(function walk(node, depth) {
if (node === null || node === undefined) return;
if (typeof node === 'string') { rows.push({ kind: 'tree', i: n++, depth: depth, label: node, note: null, calc: null, time: null }); return; }
rows.push({ kind: 'tree', i: n++, depth: depth, label: node.label || '', note: node.note || null, calc: node.calc || null, time: node.time || null });
(node.children || []).forEach((c) => walk(c, depth + 1));
})(sc.tree, 0);
(sc.cut_by || []).forEach((c, i) => rows.push({ kind: 'cut', i: i, label: typeof c === 'string' ? c : (c.label || ''), added: typeof c === 'object' && c !== null && !!c.added_by_owner }));
(ra.checks || []).forEach((c, i) => rows.push({ kind: 'pcheck', i: i, name: typeof c === 'string' ? c : (c.name || '') }));
(sc.not_covered || []).forEach((x, i) => rows.push({ kind: 'nc', i: i, label: typeof x === 'string' ? x : (x.label || ''), why: (x && x.why) || null }));
(p.chain || []).forEach((q, i) => rows.push({ kind: 'q', i: i, n: i + 1, qkind: q.kind || null, question: q.question || '',
means: q.means || '', looks_at: q.looks_at || '', answerable: q.answerable || 'yes', gap: q.gap || null,
separates: (q.separates || []).join(' \u00b7 ') }));
(p.answers_to_option || []).forEach((x, i) => rows.push({ kind: 'ato', i: i, if: x.if || '', option: x.option || '', owner: x.owner || '' }));
(pv.delivered_as || []).forEach((t, i) => rows.push({ kind: 'deliv', i: i, text: String(t) }));
(pv.answer_fields || []).forEach((t, i) => rows.push({ kind: 'afield', i: i, text: String(t) }));
(pv.sections || []).forEach((x, i) => rows.push({ kind: 'pvsec', i: i, n: i + 1, title: x.title || '', visual: x.visual || '' }));
return rows;
}
dash.loader('vd', {
description: 'The Vedha engine\u2019s dashboard for this plan, as rows: the answer, the checks, one panel per question with its charts, the path, every period and the pins. Nothing is calculated on the page.',
fn: ({ answer }) => {
const a = answer || {}, d = a.details || a;
const stage = a.stage || d.stage || (d.view ? 'run' : (d.plan && d.chain ? 'plan' : 'run'));
if (stage === 'plan') return planRows(d);
const v = d.view || {}, run = d.run || {};
const flat = (o) => { const r = {}; Object.keys(o || {}).forEach((k) => { const x = o[k]; r[k] = x !== null && typeof x === 'object' ? JSON.stringify(x) : x; }); return r; };
const rows = [];
rows.push({ kind: 'meta', stage: 'run', title: v.title || null, subtitle: v.subtitle || null, badge: v.badge || null, period: v.period || null, data_as_of: v.data_as_of || run.data_as_of || null,
refreshed: v.refreshed || null, traced: v.traced || null, next: v.next || null, vkind: v.kind || null, headline: run.headline || a.summary || null, plan_id: v.plan_id || a.plan_id || null, run_id: v.run_id || a.run_id || null });
if (v.answer) rows.push(Object.assign({ kind: 'answer' }, flat(v.answer)));
if (v.last_period) rows.push(Object.assign({ kind: 'last' }, flat(v.last_period)));
((v.narrative || {}).sections || []).forEach((s, i) => rows.push({ kind: 'story', i: i, key: s.key || null, title: s.title || '', text: s.text || '', steps: (s.steps || []).join(', ') }));
(v.checks || []).forEach((c, i) => rows.push(Object.assign({ kind: 'check', i: i }, flat(c))));
(v.panels || []).forEach((p) => {
rows.push({ kind: 'panel', n: p.n, title: p.title || '', status: p.status || null, finding: p.finding || '', reasoning: p.reasoning || '', because: p.because || '', branch: p.branch || '', layout: p.layout || null, tier: p.tier || null, tiers: p.tiers || null });
(p.pointers || []).forEach((x, i) => rows.push({ kind: 'pointer', n: p.n, i: i, pk: x.kind || '', title: x.title || '', text: x.text || '', conf: x.confidence || '', note: x.note || '', rj: x.rows && x.rows.length ? JSON.stringify(x.rows) : '' }));
(p.cards || []).forEach((cd, i) => rows.push({ kind: 'card', n: p.n, i: i, workflow: cd.workflow || '', metric: cd.metric || '',
shown: cd.shown || '', change: cd.change || null, change_tone: cd.change_tone || '', status: cd.status || null, range: cd.range || null,
confidence: cd.confidence || null, owner: cd.owner || null, note: cd.note || null, trend: cd.trend ? JSON.stringify(cd.trend) : null, feeds: cd.feeds || null, model: cd.model ? JSON.stringify(cd.model) : '', rolls_up: Array.isArray(cd.rolls_up) ? cd.rolls_up.join(', ') : null }));
(p.charts || []).forEach((ch, c) => {
const band = Array.isArray(ch.band) ? ch.band : null;
rows.push({ kind: 'chart', n: p.n, c: c, role: ch.role || '', model: ch.model ? JSON.stringify(ch.model) : '', legend: ch.legend || '', title: ch.title || '', ctype: ch.kind || ch.insight_type || ch.type || 'line', unit: ch.unit || null, band_lo: band ? band[0] : null, band_hi: band ? band[1] : null, source: ch.source || null, json: JSON.stringify(ch),
table: ch.table ? JSON.stringify(ch.table) : null });
const series = Array.isArray(ch.series) ? ch.series : [{ label: ch.title || '', points: ch.points || [] }];
series.forEach((se, s) => (se.points || []).forEach((pt, i) => rows.push({ kind: 'point', n: p.n, c: c, s: s, series: se.label || '', i: i, x: pt.x === undefined ? null : String(pt.x),
t: pt.t || null, y: pt.y === undefined ? null : pt.y, shown: pt.shown || null, status: pt.status || null, maturity: pt.maturity || null,
lo: pt.lo === undefined ? null : pt.lo, hi: pt.hi === undefined ? null : pt.hi })));
});
});
(v.causes || []).forEach((c, i) => rows.push({ kind: 'cause', i: i, altitude: c.altitude || '', title: c.title || '', text: c.text || '', by: c.by || '', conf: c.confidence || '', note: c.note || '', metric: c.metric || '', flag: c.flag || '', ft: c.flag_tone || '', ck: c.kind || '', nl: c.now_label || '', bl: c.before_label || '', rj: c.rows && c.rows.length ? JSON.stringify(c.rows) : '' }));
(v.ask || []).forEach((q, i) => rows.push({ kind: 'ask', i: i, text: String(q) }));
(v.covers || []).forEach((c, i) => rows.push({ kind: 'cover', i: i, label: c.label || '', text: c.text || '' }));
(v.path || []).forEach((t, i) => rows.push({ kind: 'path', i: i, text: String(t) }));
(v.history || d.history || []).forEach((h, i) => rows.push(Object.assign({ kind: 'history', i: i }, flat(h))));
(v.pins || []).forEach((p, i) => rows.push(Object.assign({ kind: 'pin', i: i }, flat(p))));
(v.ruled_out || []).forEach((t, i) => rows.push({ kind: 'ruled_out', i: i, text: typeof t === 'string' ? t : JSON.stringify(t) }));
(v.gaps || []).concat(v.warnings || []).forEach((t, i) => rows.push({ kind: 'gap', i: i, text: typeof t === 'string' ? t : (t.what ? t.what + (t.why ? ': ' + t.why : '') : JSON.stringify(t)) }));
const dec = v.decide || {};
(dec.options || []).forEach((o, i) => rows.push({ kind: 'option', i: i, id: o.id || null, label: o.label || String(o.id), pointed: !!o.pointed, decided: !!dec.decided && (dec.decided === o.id || dec.decided === o.label) }));
return rows;
},
});
const pick = (id, kind, title) => dash.calc(id, { title: title, description: title + ', as the engine returned it.', inputs: ['vd'], fn: (rows) => rows.filter((r) => r.kind === kind) });
pick('vd_checks', 'check', 'Checks'); pick('vd_history', 'history', 'Every period'); pick('vd_pins', 'pin', 'Pins');
pick('vd_ruled', 'ruled_out', 'Ruled out'); pick('vd_gaps', 'gap', 'Not covered'); pick('vd_path', 'path', 'Path'); pick('vd_options', 'option', 'Options');
pick('vd_cut', 'cut', 'Cut by'); pick('vd_nc', 'nc', 'Not covered in the plan'); pick('vd_ato', 'ato', 'Answers to option'); pick('vd_pvsec', 'pvsec', 'Preview sections');
const STATUS = { pass: ['passed', 'vd-in'], passed: ['passed', 'vd-in'], fail: ['failed', 'vd-out'], failed: ['failed', 'vd-out'], settling: ['still settling', 'vd-part'],
in: ['inside its normal', 'vd-in'], in_band: ['inside its normal', 'vd-in'], inside: ['inside its normal', 'vd-in'], above: ['above its normal', 'vd-out'], below: ['below its normal', 'vd-out'],
final: ['settled', 'vd-in'], in_flight: ['still settling', 'vd-part'], keep: ['keep', 'vd-in'], adjust: ['adjust', 'vd-part'], stop: ['stop', 'vd-out'] };
const word = (v) => (STATUS[v] ? STATUS[v][0] : String(v).replace(/_/g, ' '));
const cls = (v) => (STATUS[v] ? STATUS[v][1] : 'vd-na');
const OUT = (st) => ['above', 'below', 'outside'].includes(st);
function fmt(v, f) {
if (f === 'added') return v === true || v === 'true' ? 'you added this' : 'from the model';
if (v === null || v === undefined || v === '') return '\u2014';
if (f === 'status') return word(v);
if (f === 'date') return d3.utcFormat('%b %-d, %Y')(new Date(String(v).slice(0, 10)));
return String(v);
}
const rowsOf = (id) => { const d = dash.data(id); return d.status === 'ok' && Array.isArray(d.data) ? d.data : null; };
const where = (rows, w) => { const p = w.split('&').map((s) => s.split('=').map(decodeURIComponent)); return rows.find((r) => p.every(([k, v]) => String(r[k]) === v)); };
const el = (tag, cl, text) => { const e = document.createElement(tag); if (cl) e.className = cl; if (text !== undefined) e.textContent = text; return e; };
function fillMarks(rows) {
document.querySelectorAll('.vd [data-source="vd"][data-field]').forEach((m) => {
if (!rows) { m.textContent = '\u2014'; return; }
const r = m.dataset.where ? where(rows, m.dataset.where) : rows[0];
m.textContent = fmt(r ? r[m.dataset.field] : null, m.dataset.format || 'text');
});
}
function fillTables() {
document.querySelectorAll('.vd table[data-source][data-row-key]').forEach((t) => {
const rows = rowsOf(t.dataset.source), body = t.tBodies[0] || t.createTBody();
const cols = Array.from(t.querySelectorAll('th[data-field]')).map((th) => [th.dataset.field, th.dataset.format || 'text']);
body.replaceChildren(); if (!rows) return;
if (!rows.length && t.dataset.empty) { const tr = el('tr'), td = el('td', 'vd-note', t.dataset.empty); td.colSpan = cols.length; tr.append(td); body.append(tr); return; }
rows.forEach((r) => { const tr = el('tr'); cols.forEach(([f, ff]) => { const td = el('td'); if (ff === 'status') td.append(el('span', 'vd-chip ' + cls(r[f]), word(r[f]))); else td.textContent = fmt(r[f], ff); tr.append(td); }); body.append(tr); });
});
}
function fillAnswer(rows) {
const ans = rows.find((r) => r.kind === 'answer') || {};
const ansKv = document.querySelector('#answer .vd-kv');
if (ansKv) {   // an answer field the engine did not fill (no lever, owner or check-by) is left out, not shown as a dash
Array.from(ansKv.children).forEach((d) => { const m = d.querySelector('[data-field]'); const v = m ? ans[m.dataset.field] : null; d.hidden = !!m && (v === null || v === undefined || v === ''); });
ansKv.hidden = Array.from(ansKv.children).every((d) => d.hidden);
}
const unsure = ans.option === null || ans.option === undefined || ans.option === ''
|| String(ans.label || '').toLowerCase() === 'no clear option';
document.getElementById('answer').classList.toggle('vd-unsure-card', unsure);
document.getElementById('unsure').hidden = !unsure;
const cl = document.getElementById('checkline'); cl.replaceChildren();
const checks = rows.filter((r) => r.kind === 'check');
cl.classList.toggle('vd-doubt', checks.some((c) => !['pass', 'passed'].includes(c.status)));
checks.forEach((c) => cl.append(el('span', 'vd-chip ' + cls(c.status), (['pass', 'passed'].includes(c.status) ? '\u2713 ' : '') + c.name + (['pass', 'passed'].includes(c.status) ? '' : ' \u00b7 ' + word(c.status)))));
const ob = document.getElementById('options'); ob.replaceChildren();
const opts = rows.filter((r) => r.kind === 'option');
document.getElementById('options-wrap').hidden = !opts.length;
opts.forEach((o) => ob.append(el('span', 'vd-opt' + (o.pointed ? ' vd-pointed' : '') + (o.decided ? ' vd-decided' : ''), o.label + (o.decided ? ' \u00b7 decided' : (o.pointed ? ' \u00b7 pointed to' : '')))));
document.getElementById('decide-note').hidden = !opts.length || unsure;
const last = rows.find((r) => r.kind === 'last'), card = document.getElementById('last-period'), kv = document.getElementById('last-kv');
card.hidden = !last; kv.replaceChildren();
if (last) Object.keys(last).filter((k) => k !== 'kind' && last[k] !== null && last[k] !== undefined && last[k] !== '').forEach((k) => { const d = el('div'); d.append(el('span', 'vd-label', k.replace(/_/g, ' ')), el('span', null, fmt(last[k], ['outcome', 'status'].includes(k) ? 'status' : 'text'))); kv.append(d); });
const ps = document.getElementById('path'); ps.replaceChildren();
rows.filter((r) => r.kind === 'path').forEach((p) => ps.append(el('span', null, p.text)));
}
function drawChart(box, chart, pts) {
const pct = chart.unit === 'pct' || chart.unit === 'percent' || pts.some((p) => /%$/.test(String(p.shown || '')));
const f = pct ? d3.format('.0%') : d3.format('~s');
const series = d3.groups(pts, (p) => p.s).map(([s, list]) => ({ s: s, label: list[0].series, list: list.sort((a, b) => a.i - b.i) }));
const timed = pts.every((p) => p.t);
const keys = timed ? null : Array.from(new Set(series[0].list.map((p) => p.x)));
const H = Number(box.dataset.height || 160), W = Math.max(240, box.clientWidth), m = { t: 10, r: timed ? 12 : 26, b: 22, l: 44 };
const ys = pts.map((p) => p.y).filter((y) => y !== null).concat([chart.band_lo, chart.band_hi].filter((y) => y !== null));
const y = d3.scaleLinear([Math.min(0, d3.min(ys)), (d3.max(ys) || 1) * 1.08], [H - m.b, m.t]).nice();
const x = timed ? d3.scaleUtc(d3.extent(pts, (p) => new Date(p.t)), [m.l, W - m.r]) : d3.scalePoint(keys, [m.l, W - m.r]);
const X = (p) => (timed ? x(new Date(p.t)) : x(p.x));
const svg = d3.select(box).append('svg').attr('width', '100%').attr('viewBox', [0, 0, W, H]);
const banded = series[0].list.filter((p) => p.lo !== null && p.hi !== null);
if (banded.length) svg.append('path').datum(banded).attr('fill', 'var(--cds-chart-grid)').attr('d', d3.area().curve(d3.curveStepAfter).x(X).y0((p) => y(p.lo)).y1((p) => y(p.hi)));
else if (chart.band_lo !== null && chart.band_hi !== null) svg.append('rect').attr('x', m.l).attr('width', W - m.l - m.r).attr('y', y(chart.band_hi)).attr('height', Math.max(0, y(chart.band_lo) - y(chart.band_hi))).attr('fill', 'var(--cds-chart-grid)');
const ax = svg.append('g').attr('transform', 'translate(0,' + (H - m.b) + ')');
if (timed) ax.call(d3.axisBottom(x).ticks(Math.max(2, Math.floor(W / 110))).tickFormat(d3.utcFormat('%b %-d')).tickSizeOuter(0));
else { const every = Math.max(1, Math.ceil(keys.length / Math.max(2, Math.floor(W / 70)))); ax.call(d3.axisBottom(x).tickValues(keys.filter((k, i) => i % every === 0)).tickSizeOuter(0)); }
ax.attr('font-size', null).attr('font-family', null).selectAll('text').attr('fill', 'var(--color-fg-muted)').attr('class', 'vd-note');
ax.select('.domain').attr('stroke', 'var(--cds-chart-axis)'); ax.selectAll('.tick line').remove();
const ay = svg.append('g').attr('transform', 'translate(' + m.l + ',0)').call(d3.axisLeft(y).ticks(H < 140 ? 2 : 4).tickFormat(f).tickSizeOuter(0));
ay.attr('font-size', null).attr('font-family', null).selectAll('text').attr('fill', 'var(--color-fg-muted)').attr('class', 'vd-note');
ay.select('.domain').remove(); ay.selectAll('.tick line').remove();
series.forEach((se, k) => {
const col = dash.colors[k % dash.colors.length], ok = se.list.filter((p) => p.y !== null);
svg.append('path').datum(ok).attr('fill', 'none').attr('stroke', col).attr('stroke-width', 2).attr('stroke-linejoin', 'round').attr('d', d3.line().x(X).y((p) => y(p.y)));
svg.append('g').selectAll('circle').data(ok).join('circle').attr('cx', X).attr('cy', (p) => y(p.y)).attr('r', (p, i) => (i === ok.length - 1 ? 4 : 2.5))
.attr('fill', (p) => (p.maturity === 'in_flight' ? 'var(--color-panel)' : (OUT(p.status) ? 'var(--cds-chart-status-critical)' : col)))
.attr('stroke', (p) => (OUT(p.status) ? 'var(--cds-chart-status-critical)' : col)).attr('stroke-width', 1.5)
.append('title').text((p) => (p.x || p.t) + ' \u00b7 ' + (p.shown || p.y) + (p.status ? ' \u00b7 ' + word(p.status) : '') + (p.maturity === 'in_flight' ? ' \u00b7 still settling' : ''));
});
const lg = el('div', 'vd-note vd-legend');
if (series.length > 1) series.forEach((se, k) => { const sw = el('span', 'vd-swatch'); sw.style.background = dash.colors[k % dash.colors.length]; lg.append(sw, document.createTextNode(se.label)); });
if (banded.length || chart.band_lo !== null) lg.append(document.createTextNode((series.length > 1 ? ' \u00b7 ' : '') + 'shaded: its normal range'));
if (pts.some((p) => p.maturity === 'in_flight')) lg.append(document.createTextNode(' \u00b7 hollow points are still settling'));
if (lg.childNodes.length) box.append(lg);
}
const asTable = new Set();
const short = (unit, v, money) => {
if (v === null || v === undefined) return '\u2014';
if (unit === 'percent' || unit === 'pct') return d3.format('.1%')(v);
if ((unit === 'usd' || unit === '$') && money) return new Intl.NumberFormat(money.format === 'en-IN' ? 'en-IN' : 'en-US', { style: 'currency', currency: money.currency || 'USD', notation: 'compact', maximumFractionDigits: 2 }).format(v);
  if (unit === 'usd' || unit === '$') { const a = Math.abs(v); return (v < 0 ? '-' : '') + '$' + (a >= 1e6 ? d3.format('.2f')(a / 1e6) + 'M' : a >= 1e3 ? d3.format('.1f')(a / 1e3) + 'K' : d3.format('.0f')(a)); }
return d3.format(',~r')(Math.round(v * 100) / 100);
};
function engineTable(t) {
const tbl = el('table', 'vd-table vd-ctable'), head = el('tr'), body = el('tbody');
(t.columns || []).forEach((c) => head.append(el('th', c.align === 'right' ? 'vd-num' : null, c.label)));
const thead = el('thead'); thead.append(head); tbl.append(thead, body);
const line = (cells, cls) => { const tr = el('tr', cls); (t.columns || []).forEach((c) => tr.append(el('td', c.align === 'right' ? 'vd-num' : null, (cells || {})[c.key] || ''))); return tr; };
(t.rows || []).forEach((r) => {
const tr = line(r.cells, r.flag === 'below' || r.flag === 'above' ? 'vd-out-row' : r.flag === 'weakest' ? 'vd-out-row' : null);
const ch = tr.querySelector('td:nth-child(' + ((t.columns || []).findIndex((c) => c.key === 'change') + 1) + ')');
if (ch && r.tone) ch.classList.add(r.tone === 'good' ? 'vd-good-text' : 'vd-out-text');
if (r.flag === 'settling') tr.classList.add('vd-soft');
body.append(tr);
});
if (t.total) { const f = el('tfoot'); f.append(line(t.total, 'vd-total')); tbl.append(f); }
const wrap = el('div'); wrap.append(tbl);
if (t.note) wrap.append(el('div', 'vd-note', t.note));
return wrap;
}
function tableOf(ch, pts, n) {
if (ch.table) { try { return engineTable(JSON.parse(ch.table)); } catch (e) {  } }
const bySeries = d3.groups(pts, (p) => p.s).map(([s, list]) => ({ s: s, label: list[0].series, list: list.sort((a, b) => a.i - b.i) }));
const multi = bySeries.length > 1, first = bySeries[0].list;
const timed = ch.ctype === 'line' || ch.ctype === 'control' || ch.ctype === 'lines';
const banded = !multi && first.some((p) => p.lo !== null && p.hi !== null), judged = !multi && first.some((p) => p.status);
const tbl = el('table', 'vd-table vd-ctable'), head = el('tr');
head.append(el('th', null, ch.ctype === 'line' || ch.ctype === 'control' || ch.ctype === 'lines' ? 'Period' : 'Name'));
if (multi) bySeries.forEach((se) => head.append(el('th', 'vd-num', se.label || 'Value')));
else head.append(el('th', 'vd-num', 'Value'));
if (banded) head.append(el('th', 'vd-num', 'Normal low'), el('th', 'vd-num', 'Normal high'));
if (judged) head.append(el('th', null, 'Against its normal'));
const thead = el('thead'); thead.append(head); tbl.append(thead);
const body = el('tbody'); tbl.append(body);
const xs = []; bySeries.forEach((se) => se.list.forEach((p) => { if (!xs.includes(p.x)) xs.push(p.x); }));
const at = (se, x) => se.list.find((p) => p.x === x);
const mark = (td, p, field) => { td.dataset.source = 'vd'; td.dataset.where = 'kind=point&n=' + n + '&c=' + ch.c + '&s=' + p.s + '&i=' + p.i; td.dataset.field = field; };
xs.forEach((x) => {
const tr = el('tr'); tr.append(el('td', null, x === null ? '\u2014' : x));
const keys = [timed ? xs.indexOf(x) : String(x)];
bySeries.forEach((se) => {
const p = at(se, x), td = el('td', 'vd-num' + (p && OUT(p.status) ? ' vd-out-text' : '') + (p && p.maturity === 'in_flight' ? ' vd-soft' : ''), p ? (p.shown || short(ch.unit, p.y, ch.money)) : '\u2014');
if (p) mark(td, p, 'shown');
keys.push(p ? p.y : null);
tr.append(td);
});
if (banded) {
const p = at(bySeries[0], x);
keys.push(p ? p.lo : null, p ? p.hi : null);
[['lo', p && p.lo], ['hi', p && p.hi]].forEach(([f, v]) => { const td = el('td', 'vd-num', short(ch.unit, v === undefined ? null : v, ch.money)); if (p && v !== null && v !== undefined) mark(td, p, f); tr.append(td); });
}
if (judged) { const p = at(bySeries[0], x); keys.push(p && p.status ? word(p.status) : ''); tr.append(el('td', p && OUT(p.status) ? 'vd-out-text' : null, p && p.status ? word(p.status) + (p.maturity === 'in_flight' ? ' \u00b7 still settling' : '') : '')); }
tr._keys = keys; body.append(tr);
});
return sortable(tbl, body);
}
function sortable(tbl, body) {
const rows = [...body.children], ths = [...tbl.tHead.rows[0].cells];
const wrap = el('div', 'vd-tbl'), bar = el('div', 'vd-tbar');
const box = el('input', 'vd-tfilter'); box.type = 'search'; box.placeholder = 'Filter rows'; box.setAttribute('aria-label', 'Filter rows');
const say = el('span', 'vd-note'); say.setAttribute('role', 'status'); say.setAttribute('aria-live', 'polite');
const none = el('tr'), nonecell = el('td', 'vd-note', 'No rows match.'); nonecell.colSpan = ths.length; none.append(nonecell); none.hidden = true;
let col = -1, dir = 0;
const cmp = (a, b) => (a === null || a === undefined || a === '') ? ((b === null || b === undefined || b === '') ? 0 : 1)
: (b === null || b === undefined || b === '') ? -1 : typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), undefined, { numeric: true });
function draw() {
const q = box.value.trim().toLowerCase();
const order = dir === 0 ? rows.slice() : rows.slice().sort((a, b) => {
const A = a._keys[col], B = b._keys[col], blank = (v) => v === null || v === undefined || v === '';
if (blank(A) || blank(B)) return cmp(A, B);
return dir * cmp(A, B);
});
let shown = 0;
order.forEach((r) => { const on = !q || r.textContent.toLowerCase().includes(q); r.hidden = !on; if (on) shown++; body.append(r); });
none.hidden = shown > 0; body.append(none);
say.textContent = q ? shown + ' of ' + rows.length + ' rows' : '';
ths.forEach((th, i) => { th.setAttribute('aria-sort', i === col && dir ? (dir > 0 ? 'ascending' : 'descending') : 'none'); });
}
ths.forEach((th, i) => {
const b = el('button', 'vd-sortbtn', th.textContent); b.type = 'button';
b.addEventListener('click', () => { if (col !== i) { col = i; dir = 1; } else dir = dir === 1 ? -1 : dir === -1 ? 0 : 1; draw(); });
th.textContent = ''; th.append(b); th.setAttribute('aria-sort', 'none');
});
box.addEventListener('input', draw);
bar.append(box, say); wrap.append(bar, tbl);
return wrap;
}
const pivotCards = new Map();
function pivotCard(ch, n) {
const key = n + '.' + ch.c, hit = pivotCards.get(key);
if (hit && hit.json === ch.json) return hit.node;
if (!window.VedhaDS || !window.VCPivot) return null;
try {
const node = el('div');
window.VedhaDS.ChartView(node, JSON.parse(ch.json), Object.assign({}, window.VCPivot.options, { legend: false, model: false }));
pivotCards.set(key, { json: ch.json, node: node });
return node;
} catch (e) { return null; }
}
function chartGrid(rows, n, height) {
const charts = rows.filter((r) => r.kind === 'chart' && r.n === n).sort((a, b) => a.c - b.c);
const grid = el('div', 'vd-charts' + (charts.length === 1 ? ' vd-one' : ''));
let lastRole = null;
charts.forEach((ch) => {
if (ch.role && ch.role !== lastRole) { lastRole = ch.role; const rl = el('div', 'vd-rolelabel', ch.role === 'goal' ? 'Goal' : ch.role === 'driver' ? 'Drivers' : ch.role); grid.append(rl); }
const card = ch.json ? pivotCard(ch, n) : null;
if (card) { if (ch.role === 'goal') card.style.gridColumn = '1 / -1'; grid.append(card); return; }
const key = n + '.' + ch.c;
const wrap = el('div', 'vd-chartwrap'), top = el('div', 'vd-charttop'); if (ch.role === 'goal') wrap.style.gridColumn = '1 / -1';
top.append(el('div', 'vd-chart-t', ch.title));
const pts = rows.filter((r) => r.kind === 'point' && r.n === n && r.c === ch.c);
const box = el('div', 'vd-chart'); box.id = 'q' + n + '-c' + ch.c; box.dataset.height = height;
box.dataset.source = 'vd'; box.dataset.where = 'kind=chart&n=' + n + '&c=' + ch.c;
const tbox = el('div', 'vd-tscroll'); tbox.id = 'q' + n + '-t' + ch.c;
if (pts.length) {
tbox.append(tableOf(ch, pts, n));
const sw = el('div', 'vd-toggle'); sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Show as');
const show = (table) => { box.hidden = table; tbox.hidden = !table; [cb, tb].forEach((b) => b.setAttribute('aria-pressed', String(b === (table ? tb : cb)))); if (table) asTable.add(key); else asTable.delete(key); };
const cb = el('button', null, 'Chart'), tb = el('button', null, 'Table'); cb.type = tb.type = 'button';
cb.addEventListener('click', () => show(false)); tb.addEventListener('click', () => show(true));
sw.append(cb, tb); top.append(sw);
wrap.append(top, box, tbox); grid.append(wrap);
setTimeout(() => { drawChart(box, ch, pts); show(asTable.has(key)); }, 0);
} else { wrap.append(top, box); box.append(el('div', 'vd-note', 'No points returned.')); grid.append(wrap); }
});
return charts.length ? grid : null;
}
function drawPanels(rows) {
const host = document.getElementById('panels'); host.replaceChildren();
const panels = rows.filter((r) => r.kind === 'panel').sort((a, b) => a.n - b.n);
const tiered = panels.some((p) => p.layout === 'tier');
host.classList.toggle('vd-tiers', tiered);
panels.forEach((p, k) => {
const card = el('article', 'vd-card' + (k === 0 && !tiered ? ' vd-wide' : '') + (p.layout === 'tier' ? ' vd-tier' : '')); card.id = 'q' + p.n;
if (p.layout === 'tier') { card.style.setProperty('--tier', String(p.tier - 1)); card.dataset.tier = String(p.tier); }
card.dataset.source = 'vd'; card.dataset.where = 'kind=panel&n=' + p.n;
const said = p.reasoning || p.finding || p.because;
if (p.layout === 'tier') {
const th = el('div', 'vd-tierhead'); th.append(el('h3', null, p.title)); if (said) th.append(el('span', 'vd-tiersay', said)); card.append(th);
} else {
const h = el('div', 'vd-qhead'); h.append(el('span', 'vd-qn', String(p.n)), el('h3', null, p.title));
if (p.status === 'off range' || p.status === 'in range') h.append(el('span', 'vd-chip ' + (p.status === 'off range' ? 'vd-out' : 'vd-in'), p.status === 'off range' ? 'flagged · off range' : 'in range'));
card.append(h);
if (said) card.append(el('div', 'vd-reason', said));
if (p.branch && p.branch !== said) card.append(el('div', 'vd-branch', p.branch));
}
const ptrs = rows.filter((r) => r.kind === 'pointer' && r.n === p.n).sort((a, b) => a.i - b.i);
if (ptrs.length && window.VedhaDS && window.VedhaDS.Pointers) { const pb = el('div'); window.VedhaDS.Pointers(pb, ptrs.map((x) => ({ kind: x.pk, title: x.title, text: x.text, confidence: x.conf, note: x.note, rows: x.rj ? JSON.parse(x.rj) : null }))); card.append(pb); }
const cards = rows.filter((r) => r.kind === 'card' && r.n === p.n).sort((a, b) => a.i - b.i);
if (cards.length) {
const kg = el('div', 'vd-kpis'); card.append(kg);
cards.forEach((cd) => {
const where = 'kind=card&n=' + p.n + '&i=' + cd.i;
const kp = el('div', 'vd-kpi' + (cd.rolls_up ? ' vd-rollup' : '') + (/below|above/.test(cd.status || '') ? ' vd-off' : '')); kp.id = 'q' + p.n + '-k' + cd.i;
kp.append(el('div', 'vd-label', [cd.workflow, cd.metric].filter(Boolean).join(' \u00b7 ')));
const v = el('div', 'vd-kpi-v', cd.shown); v.dataset.source = 'vd'; v.dataset.where = where; v.dataset.field = 'shown'; kp.append(v);
if (cd.change) { const d = el('div', 'vd-kpi-d', cd.change + ' vs prior month'); d.dataset.source = 'vd'; d.dataset.where = where; d.dataset.field = 'change'; if (cd.change_tone) d.dataset.tone = cd.change_tone; kp.append(d); }
const said2 = [cd.status, cd.range ? 'normal ' + cd.range : null, cd.owner].filter(Boolean).join(' \u00b7 ');
if (said2) { const st = el('div', 'vd-note', said2); st.dataset.source = 'vd'; st.dataset.where = where; kp.append(st); }
if (cd.rolls_up) kp.append(el('div', 'vd-note vd-feeds', 'rolls up ' + cd.rolls_up));
if (cd.feeds) kp.append(el('div', 'vd-note vd-feeds', 'feeds ' + cd.feeds));
if (cd.note) kp.append(el('div', 'vd-note', cd.note));
let trendEl = null;
if (cd.trend && window.VedhaDS && window.VedhaDS.Trend) {
let tdata = null; try { tdata = typeof cd.trend === 'string' ? JSON.parse(cd.trend) : cd.trend; } catch (e) { /* no trend drawn */ }
const tr = tdata ? window.VedhaDS.Trend(tdata, { label: cd.metric }) : null;
if (tr) { tr.dataset.source = 'vd'; tr.dataset.where = where; tr.dataset.field = 'trend'; trendEl = tr; }
}
if (trendEl) { const txt = el('div', 'vds-trend-text'); while (kp.firstChild) txt.append(kp.firstChild); kp.classList.add('vds-trend-card'); kp.append(txt, trendEl); }
kg.append(kp);
});
}
const grid = chartGrid(rows, p.n, k === 0 ? 220 : 140);
if (cards.length && grid) card.append(el('div', 'vd-label', 'Each over the last 12 periods'));
if (grid) card.append(grid); else if (!cards.length) card.append(el('div', 'vd-note', 'No chart for this question in this run.'));
host.append(card);
});
}
function fillOverall(rows) {
const card = document.getElementById('overall'), body = document.getElementById('overall-body');
const secs = rows.filter((r) => r.kind === 'story' && !r.steps).sort((a, b) => a.i - b.i);
card.hidden = !secs.length; body.replaceChildren();
secs.forEach((s) => {
const sec = el('div', 'vd-overall-sec'); sec.id = 'overall-' + (s.key || s.i);
sec.append(el('h3', null, s.title));
const p = el('p', null, s.text); p.dataset.source = 'vd'; p.dataset.where = 'kind=story&i=' + s.i; p.dataset.field = 'text';
sec.append(p); body.append(sec);
});
}
const ANSWERABLE = { yes: ['\u2713', 'vd-in'], partly: ['\u25D0', 'vd-part'], no: ['\u2717', 'vd-out'] };
function kvline(label, text) { const d = el('div', 'vd-line'); d.append(el('span', 'vd-label', label), el('span', null, text)); return d; }
function chips(hostId, rows, kindName, cl, field) {
const host = document.getElementById(hostId); if (!host) return;
host.replaceChildren();
rows.filter((r) => r.kind === kindName).forEach((r) => host.append(el('span', cl, r[field])));
}
function fillPlan(rows) {
const tree = document.getElementById('tree'); tree.replaceChildren();
rows.filter((r) => r.kind === 'tree').sort((a, b) => a.i - b.i).forEach((t) => {
const line = el('div', 'vd-tree-l'); line.style.paddingInlineStart = (t.depth * 18) + 'px';
line.append(el('span', 'vd-tree-lab', t.label));
const bits = [t.note, t.calc, t.time].filter(Boolean).join(' \u00b7 ');
if (bits) line.append(el('span', 'vd-note', ' ' + bits));
tree.append(line);
});
const ch = document.getElementById('chain-list'); ch.replaceChildren();
rows.filter((r) => r.kind === 'q').sort((a, b) => a.n - b.n).forEach((q) => {
const card = el('article', 'vd-card'), h = el('div', 'vd-qhead');
const mark = ANSWERABLE[q.answerable] || ANSWERABLE.yes;
h.append(el('span', 'vd-qn', String(q.n)), el('h3', null, q.question),
el('span', 'vd-chip ' + mark[1], mark[0] + ' ' + String(q.answerable).replace(/_/g, ' ')));
card.append(h);
if (q.means) card.append(kvline('What it means', q.means));
if (q.looks_at) card.append(kvline('Where it looks', q.looks_at));
if (q.separates) card.append(kvline('Decides between', q.separates));
if (q.gap) card.append(el('div', 'vd-branch', 'Missing: ' + q.gap));
ch.append(card);
});
chips('plan-options', rows, 'poption', 'vd-opt', 'label');
chips('deliv', rows, 'deliv', 'vd-opt', 'text');
chips('afields', rows, 'afield', 'vd-opt', 'text');
chips('pchecks', rows, 'pcheck', 'vd-chip vd-na', 'name');
}
const PAGES = { run: ['situation', 'history', 'how'], plan: ['scope', 'chain', 'preview'] };
const tabs = Array.from(document.querySelectorAll('.vd .vd-tab[data-page]'));
let current = 'situation';
let REVIEW = false;
function applyStage(stage) {
document.getElementById('tabs-run').hidden = stage !== 'run';
const th = document.getElementById('tab-history'); if (th) th.hidden = true;
document.getElementById('tabs-plan').hidden = stage !== 'plan';
document.getElementById('waiting').hidden = stage !== 'plan';
if (!PAGES[stage].includes(current)) current = PAGES[stage][0];
tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.page === current)));
document.querySelectorAll('.vd .vd-page').forEach((p) => { p.hidden = p.id !== current; });
}
function fillCovers(rows) {
const host = document.getElementById('covers'); if (!host) return;
const list = rows.filter((r) => r.kind === 'cover').sort((a, b) => a.i - b.i);
host.hidden = !list.length;
if (window.VedhaDS && window.VedhaDS.CoversNote) window.VedhaDS.CoversNote(host, list);
}
function fillLegend(rows) {
const host = document.getElementById('legend'); if (!host || !window.VedhaDS || !window.VedhaDS.Legend) return;
const n = window.VedhaDS.Legend(host, rows.filter((r) => r.kind === 'chart').map((r) => ({ legend: r.legend })));
host.hidden = !n;
}
function fillCauses(rows) {
const card = document.getElementById('causes'), body = document.getElementById('causes-body'); if (!card || !window.VedhaDS || !window.VedhaDS.Causes) return;
const n = window.VedhaDS.Causes(body, rows.filter((r) => r.kind === 'cause').sort((a, b) => a.i - b.i).map((r) => ({ altitude: r.altitude, title: r.title, text: r.text, by: r.by, confidence: r.conf, note: r.note, metric: r.metric, flag: r.flag || null, flag_tone: r.ft || null, kind: r.ck, now_label: r.nl, before_label: r.bl, rows: r.rj ? JSON.parse(r.rj) : null })));
card.hidden = !n;
const num = document.getElementById('causes-n'); if (num) num.textContent = String(rows.filter((r) => r.kind === 'panel').length + 1);
}
function fillAsk(rows) {
const card = document.getElementById('ask'), body = document.getElementById('ask-body'); if (!card || !window.VedhaDS || !window.VedhaDS.AskFurther) return;
const n = window.VedhaDS.AskFurther(body, rows.filter((r) => r.kind === 'ask').sort((a, b) => a.i - b.i).map((r) => r.text));
card.hidden = !n;
const note = document.getElementById('next-note'); if (note) note.hidden = n > 0;
}
function fillModel(rows) {
const card = document.getElementById('model-card'), body = document.getElementById('model-body'); if (!card) return;
body.replaceChildren();
const cv = document.getElementById('model-covers');
if (cv) { const list = REVIEW ? rows.filter((r) => r.kind === 'cover').sort((a, b) => a.i - b.i) : []; cv.hidden = !list.length; if (window.VedhaDS && window.VedhaDS.CoversNote) window.VedhaDS.CoversNote(cv, list); }
const titles = {}; rows.filter((r) => r.kind === 'panel').forEach((p) => { titles[p.n] = p.title; });
const seen = new Set(); let grid = null, lastN = null;
rows.filter((r) => (r.kind === 'chart' || r.kind === 'card') && r.model).forEach((r) => {
const isCard = r.kind === 'card', name = isCard ? r.metric : r.title;
let m; try { m = JSON.parse(r.model); } catch (e) { return; }
if (!m || !(m.definition || (m.dimensions || []).length) || seen.has(name)) return;
seen.add(name);
if (r.n !== lastN) { lastN = r.n; if (titles[r.n]) body.append(el('h3', 'vd-modelalt', 'What ' + titles[r.n] + ' is measured by')); grid = el('div', 'vd-modelgrid'); body.append(grid); }
const item = el('div', 'vd-mcard');
if (isCard && r.workflow) item.append(el('div', 'vd-mrole', r.workflow));
else if (r.role) item.append(el('div', 'vd-mrole', r.role === 'goal' ? 'Goal' : r.role === 'driver' ? 'Driver' : r.role));
item.append(el('div', 'vd-modelname', String(name).replace(/ \u00b7 .*$/, '')));
const part = (k, v) => { item.append(el('div', 'vd-mk', k)); item.append(el('div', 'vd-mv' + (v ? '' : ' vd-none'), v || 'None listed')); };
if (m.definition) part('Definition', m.definition);
part('Dimensions', (m.dimensions || []).join(', '));
if (r.unit) part('Unit', r.unit);
grid.append(item);
});
card.hidden = !seen.size;
const hd = document.getElementById('model-h'); if (hd) hd.hidden = true;
const ex = document.getElementById('how-extra'); if (ex) ex.hidden = !card.hidden;
const tb = document.getElementById('tab-how'); if (tb) tb.textContent = 'Semantic model';
}
function render() {
const d = dash.data('vd');
if (d.status === 'error' || d.status === 'connect') { document.getElementById('panels').replaceChildren(el('div', 'vd-failed', 'Couldn\u2019t reach the Vedha engine')); return; }
const rows = d.status === 'ok' ? d.data : null;
const meta = rows ? rows.find((r) => r.kind === 'meta') : null;
REVIEW = !!(meta && meta.vkind === 'review');
if (current === 'history') current = 'situation';
applyStage(meta && meta.stage === 'plan' ? 'plan' : 'run');
fillMarks(rows); fillTables();
if (!rows) return;
if (meta && meta.stage === 'plan') { fillPlan(rows); return; }
fillAnswer(rows);
if (!document.getElementById('situation').hidden) { fillLegend(rows); drawPanels(rows); fillCauses(rows); fillCovers(rows); fillOverall(rows); fillAsk(rows); }
fillModel(rows);
}
function show(id) { current = id; dash.setLink(id); render(); }
tabs.forEach((b) => b.addEventListener('click', () => show(b.dataset.page)));
dash.onData(render);
const start = document.getElementById(location.hash.slice(1));
show(start && start.classList.contains('vd-page') ? start.id : 'situation');
})();
