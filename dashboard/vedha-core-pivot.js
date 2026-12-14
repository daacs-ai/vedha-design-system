dash.loader('pivot', {
description: "The engine's pivot for the spec the controls set, with the charts it draws when the connector can send them.",
fn: async ({answer, call}) => {
const d = (answer && answer.details) || null;
if (!d || !d.view) return {data: {kind: 'limit', summary: (answer && answer.summary) || 'The engine did not run this pivot.'}};
try {
const again = await call('pivot', {spec: d.spec, base_plan_id: d.base_plan_id, with_chart: true});
const x = again && again.details;
if (x && x.view) return {data: {...x, kind: 'pivot'}};
} catch (e) {  }
return {data: {...d, kind: 'pivot'}};
}
});
function held(d, test) {
for (const c of [d, d && d.data, Array.isArray(d) ? d[0] : null, Array.isArray(d) && d[0] ? d[0].data : null, d && d.rows && d.rows[0]]) {
if (c && typeof c === 'object' && test(c)) return c;
}
return null;
}
dash.loader('fields', {
description: "The metrics and cuts a pivot can be built from (names and members only).",
fn: ({answer}) => {
const d = (answer && answer.details) || {};
return {data: {
metrics: (d.metrics || []).map((m) => ({name: m.name, label: m.label || m.name})),
dimensions: (d.dimensions || []).map((x) => ({
name: x.name, label: x.label || x.name.replace(/_/g, ' '),
members: (x.member_count <= 40 ? (x.members || []) : []).map((m) => ({value: m.value, label: m.label || String(m.value)}))
}))
}};
}
});
function fieldsVia() {
return new Promise((resolve) => {
const t0 = Date.now();
const tick = () => {
const f = dash.data('fields');
const got = f.status === 'ok' ? held(f.data, (x) => Array.isArray(x.dimensions)) : null;
if (got) return resolve(got);
if (f.status === 'error' || Date.now() - t0 > 30000) return resolve(null);
setTimeout(tick, 250);
};
tick();
});
}
function textOf(filters) {
const out = [];
for (const f of filters || []) {
if (!f || !f.field || !['in', 'not_in'].includes(f.op) || !Array.isArray(f.values) || !f.values.length) return null;
out.push(`${f.field}:${f.op}:${f.values.join('|')}`);
}
return out.length ? out : ['none'];
}
function pivotVia({spec, base_plan_id}) {
const filterText = textOf(spec.filters);
if (!filterText) return Promise.reject(new Error("This chart has a filter that can't be changed here."));
dash.setParams({
metrics: spec.metrics, rows: spec.rows, columns: spec.columns || '', periods: !!spec.time_columns,
grain: spec.time.grain, start: spec.time.start, end: spec.time.end, totals: spec.totals !== false,
parts: !!spec.include_parts, format: spec.format || 'none', base_id: base_plan_id, filters: filterText
});
const same = (a) => a && a.spec && a.spec.rows.replace(/\s/g, '') === spec.rows.replace(/\s/g, '') &&
JSON.stringify(a.spec.metrics) === JSON.stringify(spec.metrics) && a.spec.time.start === spec.time.start &&
a.spec.time.end === spec.time.end && (a.spec.columns || '').replace(/\s/g, '') === (spec.columns || '').replace(/\s/g, '') &&
!!a.spec.time_columns === !!spec.time_columns && JSON.stringify(textOf(a.spec.filters)) === JSON.stringify(filterText) && (a.spec.format || 'none') === (spec.format || 'none');
return new Promise((resolve, reject) => {
const t0 = Date.now();
const tick = () => {
const p = dash.data('pivot');
const got = p.status === 'ok' ? held(p.data, (x) => x.kind === 'limit' || (x.spec && x.view)) : null;
if (got && got.kind === 'limit') return resolve({kind: 'limit', summary: got.summary});
if (got && same(got)) return resolve({kind: 'pivot', details: got});
if (p.status === 'error') return reject(new Error(p.message || 'The engine did not answer.'));
if (Date.now() - t0 > 90000) return reject(new Error('The engine took too long to answer.'));
setTimeout(tick, 300);
};
setTimeout(tick, 300);
});
}
window.VCPivot = {options: {
pivot: pivotVia, fields: fieldsVia, source: 'vd pivot fields', expectAsOf: null,
controls: ['Metrics', 'Rows', 'Columns', 'Periods across', 'Totals', 'Rate parts', 'Heatmap', 'Range', 'Filters']
}};
