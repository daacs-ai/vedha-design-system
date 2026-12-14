(function (global) {
"use strict";
const D = global.VedhaDS;
if (!D) throw new Error("vedha-ds-reason.js needs vedha-ds.js loaded first");
function el(tag, attrs, ...kids) {
const e = document.createElement(tag);
for (const [k, v] of Object.entries(attrs || {})) {
if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
else if (k.startsWith("aria-") && typeof v === "boolean") e.setAttribute(k, String(v));
else if (v !== false && v !== null && v !== undefined) e.setAttribute(k, v === true ? "" : v);
}
for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false && k !== "") e.append(k.nodeType ? k : String(k));
return e;
}
const has = (x) => x !== null && x !== undefined && x !== "" && !(Array.isArray(x) && !x.length);
const textOf = (x) => (typeof x === "string" ? x : x && (x.text || x.summary || x.why || x.name || x.label)) || "";
const section = (cls, title, ...kids) => el("section", { class: `vds-r ${cls}` }, title ? el("h3", { class: "vds-r-h" }, title) : null, ...kids);
const facts = (pairs) => {
const rows = pairs.filter(([, v]) => has(v));
return rows.length ? el("dl", { class: "vds-facts" }, rows.flatMap(([k, v]) => [el("dt", null, k), el("dd", null, v)])) : null;
};
function AnswerCard(view) {
const a = view.answer || {};
const none = !has(a.option);
const lede = (view.narrative && view.narrative.headline) || null;
return el("section", { class: "vds-r vds-answer", "data-none": none, "aria-labelledby": "vds-answer-h" },
el("p", { class: "vds-eyebrow", id: "vds-answer-h" }, none ? "No option is ahead" : "The run points to"),
el("p", { class: "vds-answer-option" }, none ? "The evidence points to none of the options." : a.option),
has(a.finding) ? el("p", { class: "vds-answer-finding" }, a.finding) : null,
has(a.because) ? el("p", { class: "vds-because" }, a.because) : null,
lede && lede !== a.finding ? el("p", { class: "vds-lede" }, lede) : null,
facts([["Lever", a.lever], ["Owner", a.owner], ["Watch", a.watch], ["Check by", a.check_by]]),
has(view.next) ? el("p", { class: "vds-next" }, view.next) : null);
}
function Trail(view) {
const path = view.path || [];
if (!path.length) return null;
return el("nav", { class: "vds-trail", "aria-label": "The steps the run took" },
el("ol", null, path.map((p, i) => el("li", null, el("a", { href: `#${view._uid}-step-${i + 1}` }, p)))));
}
function Step(view, p, i, last, chartOpts) {
const done = p.status === "ran";
const li = el("li", { class: "vds-step", id: `${view._uid}-step-${p.n || i + 1}`, "data-status": p.status || "ran", "data-last": last });
li.append(...[
el("div", { class: "vds-step-head" },
el("span", { class: "vds-step-n", "aria-hidden": "true" }, p.n || i + 1),
el("h4", { class: "vds-step-title" }, el("span", { class: "vds-sr" }, `Step ${p.n || i + 1}: `), p.title),
!done && has(p.status) ? el("span", { class: "vds-chip", "data-kind": "status" }, p.status) : null,
p.added ? el("span", { class: "vds-chip" }, "added by you") : null),
has(p.finding) ? el("p", { class: "vds-finding" }, p.finding) : null,
has(p.because) ? el("p", { class: "vds-because" }, p.because) : null].filter(Boolean));
if (has(p.reasoning)) li.append(el("details", { class: "vds-why" }, el("summary", null, "Why this step"), el("p", null, textOf(p.reasoning))));
if ((p.charts || []).length) {
const box = el("div", { class: "vds-step-charts" });
p.charts.forEach((c) => D.ChartView(box.appendChild(el("div")), c, chartOpts));
li.append(box);
} else if (has(p.numbers)) {
li.append(el("ul", { class: "vds-numbers" }, p.numbers.map((n) => el("li", null, `${textOf(n.name || n.metric)}: ${n.shown || n.value}`))));
}
if (has(p.branch)) li.append(el("p", { class: "vds-branch", "data-stop": last }, p.branch));
return li;
}
function ThinkingPath(view, opts) {
const panels = view.panels || [];
return section("vds-path-wrap", "How the run got there",
el("ol", { class: "vds-path" }, panels.map((p, i) => Step(view, p, i, i === panels.length - 1, (opts && opts.chart) || {}))));
}
function Assumptions(understood, title) {
if (!has(understood)) return null;
return section("vds-understood", title || "What I understood",
el("ul", { class: "vds-slots" }, understood.map((s) => el("li", { "data-inferred": !!s.inferred },
el("span", { class: "vds-slot-name" }, s.name), el("span", { class: "vds-slot-value" }, s.value),
s.inferred ? el("span", { class: "vds-chip", "data-kind": "assumed" }, "assumed") : null,
has(s.evidence) ? el("span", { class: "vds-slot-evidence" }, textOf(s.evidence)) : null))));
}
function Trust(view) {
const checks = view.checks || [];
const bits = [];
if (checks.length) bits.push(el("ul", { class: "vds-checks" }, checks.map((c) => el("li", { "data-status": c.status },
el("span", { class: "vds-check-name" }, c.name), el("span", { class: "vds-chip", "data-kind": /pass/.test(c.status) ? "pass" : "fail" }, c.status),
has(c.why) ? el("span", { class: "vds-slot-evidence" }, c.why) : null))));
if (has(view.checks_line)) bits.push(el("p", { class: "vds-note" }, view.checks_line));
if (has(view.traced)) bits.push(el("p", { class: "vds-note" }, view.traced));
const list = (title, items, kind) => has(items) ? el("div", { class: "vds-trust-block", "data-kind": kind },
el("h4", null, title), el("ul", null, items.map((x) => el("li", null, textOf(x))))) : null;
bits.push(list("Ruled out", view.ruled_out, "ruled"), list("Caveats", view.warnings, "warn"), list("Not covered", view.gaps, "gap"));
if (has(view.pins)) bits.push(el("details", { class: "vds-why" }, el("summary", null, "What each number is pinned to"),
el("ul", { class: "vds-pins" }, view.pins.map((p) => el("li", null, facts([["Measure", p.measure], ["Who", p.who], ["When", p.when], ["Compared with", p.compared_with]]))))));
const body = bits.filter(Boolean);
return body.length ? section("vds-trust", "What this rests on", body) : null;
}
function LastTime(view) {
const l = view.last_period;
if (!l) return null;
return section("vds-last", "Last time",
facts([["Period", l.period], ["Decided", l.decided], ["Watched", l.watch],
["Moved", l.moved], ["Outcome", l.outcome], ["Numbers", l.numbers]]));
}
function DecisionBar(view, opts) {
const d = view.decide;
if (!d || !(d.options || []).length) return null;
const root = section("vds-decide", "Your decision");
const list = el("ul", { class: "vds-options" });
for (const o of d.options) {
const mark = o.pointed ? el("span", { class: "vds-chip", "data-kind": "pointed" }, "the run points here") : null;
list.append(el("li", { "data-pointed": !!o.pointed }, el("span", { class: "vds-option-label" }, o.label), mark));
}
root.append(list);
return root;
}
function Header(view) {
return el("header", { class: "vds-r-header" },
el("p", { class: "vds-eyebrow" }, view.badge),
el("h2", { class: "vds-r-title" }, view.title),
has(view.subtitle) ? el("p", { class: "vds-note" }, view.subtitle) : null,
has(view.cards) ? el("dl", { class: "vds-facts vds-facts-row" }, view.cards.map((c) => el("div", null, el("dt", null, c.label), el("dd", null, c.value)))) : null);
}
let uid = 0;
function RunView(container, view, opts) {
view = Object.assign({ _uid: `vds-run${++uid}` }, view);
container.replaceChildren(el("article", { class: "vds-reason", "data-stage": "read" },
Header(view), AnswerCard(view), LastTime(view), Trail(view), ThinkingPath(view, opts), Trust(view), DecisionBar(view, opts)));
return container;
}
function PlanChain(view) {
const c = view.chain || {};
const qs = c.questions || [];
return section("vds-planchain", "The order I'd think it through",
el("ol", { class: "vds-path" }, qs.map((q, i) => el("li", { class: "vds-step", "data-last": i === qs.length - 1, "data-can": q.can },
el("div", { class: "vds-step-head" }, el("span", { class: "vds-step-n", "aria-hidden": "true" }, q.n),
el("h4", { class: "vds-step-title" }, el("span", { class: "vds-sr" }, `Question ${q.n}: `), q.title),
q.added_by_user ? el("span", { class: "vds-chip" }, "added by you") : null,
has(q.can) && q.can !== "can" && q.can !== "yes" ? el("span", { class: "vds-chip", "data-kind": "status" }, q.can) : null),
facts([["Looks at", q.looks_at], ["Decides between", q.decides_between], ["Pinned to", q.detail], ["Why not", q.reason]])))),
has(c.stop) ? el("p", { class: "vds-note" }, c.stop) : null,
has(c.answers) ? el("details", { class: "vds-why" }, el("summary", null, "What each answer would set going"),
el("ul", { class: "vds-pins" }, c.answers.map((a) => el("li", null, el("p", { class: "vds-finding" }, `${a.if}: ${a.option}`),
facts([["Owner", a.owner], ["Lever", a.lever], ["Watch", a.watch], ["Check by", a.check_by]]))))) : null);
}
function PlanView(container, view, opts) {
const s = view.scope || {};
const read = (s.read_as || []).map((r) => [r.label, has(r.detail) ? `${r.value} · ${r.detail}` : r.value]);
const say = el("p", { class: "vds-note", role: "status", "aria-live": "polite" });
const ok = view.approve && opts && opts.approve && view.status !== "approved";
container.replaceChildren(el("article", { class: "vds-reason", "data-stage": "plan" },
Header(view),
has(view.changes) ? section("vds-changes", "What changed", el("ul", null, view.changes.map((c) => el("li", null, c)))) : null,
Assumptions(view.understood),
section("vds-scope", "How I read it", facts(read)),
PlanChain(view),
has(s.not_covered) ? section("vds-trust", "Not covered", el("ul", null, s.not_covered.map((x) => el("li", null, textOf(x))))) : null,
section("vds-approve", null,
has(view.chain && view.chain.confirm) ? el("p", { class: "vds-eyebrow" }, view.chain.confirm) : null,
ok ? el("button", { type: "button", class: "vds-btn vds-btn-primary", onclick: async (e) => {
const b = e.currentTarget; b.disabled = true; say.textContent = "…";
try { const r = await opts.approve(view); say.textContent = (r && r.summary) || ""; }
catch (err) { say.textContent = String((err && err.message) || err); b.disabled = false; }
} }, view.approve.label) : null, say)));
return container;
}
Object.assign(D, { RunView, PlanView, AnswerCard, ThinkingPath, Assumptions, Trust, DecisionBar, LastTime, Trail });
})(window);
