// Vedha design system: the page side of vedha.chart/2 and PivotSpec (docs/design-system/README.md).
// A page places one component, ChartView, and gives it an engine chart. ChartView draws it by its `kind`, flips it to its
// table, and (when the chart carries a pivot and the page gives it `opts.pivot`) lets the person reshape it by editing the
// spec and calling the engine. It decides nothing: points show the engine's `shown`; the pivot table is pivot-table.js.
// opts: pivot({spec, base_plan_id, with_chart}) -> Promise<reply>   the engine's `pivot` tool, however the page reaches it
//       fields   pivot_fields `details` (metrics, dimensions with members) or a function returning it; enables the pickers
//       controls  the control names the host can honour (default all); a host that cannot send filters leaves "Filters" out
//       redundantCues  true adds a dash, a marker shape and triangles to multi-line charts (for hosts that must not rely on color); default plain
//       source   the dataset id(s) the chart's numbers come from, set as data-source on the card
//       expectAsOf  an ISO date; a reply with an older data_as_of shows the `stale` state
// Accessibility (WCAG 2.2 AA; Primer, Carbon and Highcharts practice): every chart is a focusable group with a written summary,
// arrow keys step through its points and announce them, tooltips show on focus as well as hover, color is never the only cue
// (series differ in dash and marker; an out-of-range point is a triangle), and every chart has a table and a CSV copy.
(function (global) {
  "use strict";
  const KINDS = ["control", "lines", "line", "bars", "funnel"];
  const SVG = "http://www.w3.org/2000/svg";
  const fin = Number.isFinite;

  function make(ns, tag, attrs, kids) {
    const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.setAttribute("class", v);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k.startsWith("aria-") && typeof v === "boolean") e.setAttribute(k, String(v));   // aria-pressed="false" is a value, not an absence
      else if (v !== false && v !== null && v !== undefined) e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of (kids || []).flat()) if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : String(k));
    return e;
  }
  const el = (tag, attrs, ...kids) => make(null, tag, attrs, kids);
  const sv = (tag, attrs, ...kids) => make(SVG, tag, attrs, kids);
  let uid = 0;
  const nextId = (p) => `${p}${++uid}`;

  // ── Formatting: the one place the page formats a number. A limit has no `shown`, so it takes the chart's unit. ──
  const NF = {};
  function nf(key, opts, locale = "en-US") { return NF[locale + key] || (NF[locale + key] = new Intl.NumberFormat(locale, opts)); }
  // `money` is the engine's `chart.money` ({currency, format}), sent only when the business is not USD / en-US.
  function fmtUnit(unit, x, money) {
    const locale = money && money.format === "en-IN" ? "en-IN" : "en-US", currency = (money && money.currency) || "USD";
    if (!fin(x)) return "–";
    if (unit === "percent") return nf("pct", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }, locale).format(x);
    const a = Math.abs(x), digits = a >= 1e6 ? 2 : a >= 1000 ? 1 : 2;
    if (unit === "usd") return nf(currency + digits, { style: "currency", currency, notation: "compact", maximumFractionDigits: digits }, locale).format(x);
    const t = nf("n" + digits, { notation: "compact", maximumFractionDigits: digits }, locale).format(x);
    return unit === "days" ? t + " days" : t;
  }
  const statusWords = (s) => (s === "below" ? "below its normal" : s === "above" ? "above its normal" : "inside its normal");

  // ── Series identity: the same name is the same color, dash and marker in every chart on the page (Carbon: "assign the
  // same color to each data set across the dashboard"); never color alone (Primer: a different stroke style and marker each).
  const registry = new Map();
  const DASHES = ["", "7 4", "2 3", "9 3 2 3", "1 4"];
  const MARKERS = ["circle", "square", "diamond", "plus", "cross"];
  function identity(name) {
    if (!registry.has(name)) registry.set(name, registry.size % 5);
    const i = registry.get(name);
    return { color: `var(--vds-series${i + 1})`, dash: DASHES[i], marker: MARKERS[i] };
  }

  // A marker: a series' own shape, or the shape of a point outside its normal (a triangle: down below, up above).
  function marker(shape, cx, cy, r, attrs) {
    const a = { class: "vds-dot", ...attrs };
    const poly = (pts) => sv("polygon", { ...a, points: pts.map(([x, y]) => `${cx + x * r},${cy + y * r}`).join(" ") });
    switch (shape) {
      case "square": return sv("rect", { ...a, x: cx - r * 0.85, y: cy - r * 0.85, width: r * 1.7, height: r * 1.7 });
      case "diamond": return poly([[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0]]);
      case "tri-down": return poly([[-1.15, -0.9], [1.15, -0.9], [0, 1.2]]);
      case "tri-up": return poly([[-1.15, 0.9], [1.15, 0.9], [0, -1.2]]);
      case "plus": return sv("path", { ...a, class: "vds-dot vds-glyph", d: `M${cx - r},${cy}H${cx + r}M${cx},${cy - r}V${cy + r}` });
      case "cross": return sv("path", { ...a, class: "vds-dot vds-glyph", d: `M${cx - r},${cy - r}L${cx + r},${cy + r}M${cx + r},${cy - r}L${cx - r},${cy + r}` });
      default: return sv("circle", { ...a, cx, cy, r });
    }
  }
  const shapeFor = (p, base) => (p.status === "below" ? "tri-down" : p.status === "above" ? "tri-up" : base || "circle");

  // ── XMR signals: the rule the engine says fired on a point (`signal`), strongest first. Each has its token colour
  // (--vds-signal*) and is never colour alone: rules 1-3 keep the triangle of their side, a jump is a ring, and the
  // tooltip, the notes under the chart and the table name the rule in words.
  const SIGNALS = {
    "rule 1": { key: "rule1", name: "Rule 1 · strong", words: "outside its limits" },
    "jump": { key: "jump", name: "Jump · strong", words: "a jump past its jump limit" },
    "rule 2": { key: "rule2", name: "Rule 2 · medium", words: "3 of the last 4 beyond a near-limit line" },
    "rule 3": { key: "rule3", name: "Rule 3 · weak", words: "8 or more in a row on one side of its centre" },
  };
  const signalOf = (p) => (p && SIGNALS[p.signal]) || null;
  const alertOf = (p) => (signalOf(p) ? `var(--vds-signal${signalOf(p).key})` : "var(--vds-bad)");   // a point's alert colour

  // ── StateView and Skeleton: every component says its states the same way ─────────────────────────────────────
  function StateView(state, text, ...actions) {
    return el("div", { class: "vds-state", "data-state": state, role: state === "error" || state === "refused" ? "alert" : "status" },
      text, actions.flat());
  }
  const Skeleton = () => el("div", { class: "vds-skeleton", "aria-hidden": "true" }, el("i"), el("i"), el("i"));

  // ── Reading a chart to a person who cannot see it ────────────────────────────────────────────────────────────
  function describe(chart) {
    const t = chart.title || "Chart";
    if (chart.series) {
      const n = Math.max(...chart.series.map((q) => q.points.length));
      return `${t}. ${chart.series.length} series over ${n} periods: ${chart.series.map((q) => q.name).join(", ")}.${chart.focus ? ` Focus: ${chart.focus}.` : ""}`;
    }
    const pts = (chart.points || []).filter((p) => fin(p.y));
    if (!pts.length) return `${t}. No values.`;
    if (chart.kind === "bars" || chart.kind === "funnel") {
      const top = pts.reduce((a, b) => (b.y > a.y ? b : a));
      return `${t}. ${pts.length} ${chart.kind === "funnel" ? "stages" : "items"}; largest ${top.x}, ${top.shown}.`;
    }
    const last = pts[pts.length - 1], out = pts.filter((p) => p.status).length, sig = signalOf(last);
    const fired = pts.filter((p) => signalOf(p)).length;
    return `${t}. ${pts.length} periods; latest ${last.x}, ${last.shown}` +
      (sig ? `, ${sig.name}: ${sig.words}` : last.status ? `, ${statusWords(last.status)}` : "") + "." +
      (fired ? ` ${fired} periods with a signal.` : out ? ` ${out} outside its normal.` : "") +
      (last.maturity === "in_flight" ? " The latest period is still settling." : "");
  }
  const pointText = (p, name) => {
    const sig = signalOf(p);
    return `${name ? name + " · " : ""}${p.x}: ${p.shown}` + (sig ? ` · ${sig.name} (${sig.words})` :
      p.status ? ` (${statusWords(p.status)})` : "") + (p.maturity === "in_flight" ? " · still settling" : "");
  };

  // Tooltip and keyboard: stops is a list of rows (one per series; one row for a single series), each a list of
  // {node, text}. Mouse, touch and focus all show the same tooltip; arrows move, Home/End jump, Up/Down change series.
  function Interactive(host, svg, stops, label) {
    const rows = stops.filter((r) => r.length);
    if (!rows.length) return;
    const tipEl = host.querySelector(".vds-tip") || host.appendChild(el("div", { class: "vds-tip", hidden: true }));
    const live = host.querySelector(".vds-live") || host.appendChild(el("div", { class: "vds-sr vds-live", role: "status", "aria-live": "polite" }));
    let r = 0, i = rows[0].length - 1, active = null;
    const show = (row, idx, fromKey) => {
      if (active) active.node.removeAttribute("data-active");
      r = row; i = idx; active = rows[r][i];
      active.node.setAttribute("data-active", "");
      const h = host.getBoundingClientRect(), b = active.node.getBoundingClientRect();
      tipEl.textContent = active.text; tipEl.hidden = false;
      tipEl.style.left = b.left - h.left + b.width / 2 + "px"; tipEl.style.top = b.top - h.top + "px";
      if (fromKey) live.textContent = active.text;
    };
    const hide = () => { tipEl.hidden = true; if (active) active.node.removeAttribute("data-active"); active = null; };
    rows.forEach((row, ri) => row.forEach((s, ci) => {
      s.node.addEventListener("mouseenter", () => show(ri, ci));
      s.node.addEventListener("click", () => show(ri, ci));
      s.node.addEventListener("mouseleave", hide);
    }));
    svg.setAttribute("tabindex", "0");
    svg.setAttribute("role", "group");
    svg.setAttribute("aria-roledescription", "chart");
    svg.setAttribute("aria-label", label);
    svg.addEventListener("focus", () => show(r, i, true));
    svg.addEventListener("blur", hide);
    svg.addEventListener("keydown", (e) => {
      const row = rows[r], keys = { ArrowRight: [r, Math.min(i + 1, row.length - 1)], ArrowLeft: [r, Math.max(i - 1, 0)], Home: [r, 0], End: [r, row.length - 1],
        ArrowUp: [Math.max(r - 1, 0), null], ArrowDown: [Math.min(r + 1, rows.length - 1), null] };
      if (e.key === "Escape") { hide(); return; }
      const to = keys[e.key];
      if (!to) return;
      e.preventDefault();
      const nr = to[0], ni = to[1] === null ? Math.min(i, rows[nr].length - 1) : to[1];
      show(nr, ni, true);
    });
  }

  // ── Plots ───────────────────────────────────────────────────────────────────────────────────────────────────
  // The drawing's own size is the size of the box it is drawn in, one unit to a pixel, so text stays the same size on a
  // phone and on a wide screen and the plot gets the room: wider in a wide card, taller in a tall one. HN is the height it
  // has with no spare room (a 0.4 ratio, 220 to 520; a headline chart 0.3, 150 to 340); H is the height of the box when its
  // section gives it more (a taller neighbour in the same row, a fixed-height cell). Plot sets these from its slot just
  // before it builds.
  let W = 640, H = 230, HN = 230;
  const M = { l: 58, r: 14, t: 12, b: 30 };
  function fit(width, zoom, avail) {
    W = Math.max(300, Math.min(1600, Math.round(width)));
    HN = zoom === "headline" ? Math.max(150, Math.min(340, Math.round(W * 0.3))) : Math.max(220, Math.min(520, Math.round(W * 0.4)));   // a headline chart is thinner
    H = avail > HN ? Math.min(900, Math.round(avail)) : HN;
  }

  function scaleOf(chart, vals) {
    vals = vals.filter(fin);
    if (!vals.length) return null;
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (chart.from_zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
    if (lo === hi) { lo -= 1; hi += 1; }
    const pad = chart.from_zero ? 0 : (hi - lo) * 0.08;
    lo -= pad; hi += pad;
    return { lo, hi, y: (v) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b) };
  }

  function axes(svg, chart, sc, n, xlabel, labels) {
    for (let i = 0; i <= 3; i++) {
      const v = sc.lo + ((sc.hi - sc.lo) * i) / 3, y = sc.y(v);
      svg.append(sv("line", { class: i === 0 ? "vds-axis" : "vds-grid", x1: M.l, x2: W - M.r, y1: y, y2: y }),
        sv("text", { x: M.l - 6, y: y + 4, "text-anchor": "end" }, fmtUnit(chart.unit, v, chart.money)));
    }
    const step = Math.ceil(n / 8);
    for (let i = 0; i < n; i += step) svg.append(sv("text", { x: xlabel(i), y: H - 8, "text-anchor": "middle" }, labels(i)));
  }
  const xAt = (n) => (i) => M.l + (n === 1 ? (W - M.l - M.r) / 2 : (i * (W - M.l - M.r)) / (n - 1));

  // a missing value (null, not a number) is a gap in the line, never a zero
  const runs = (pts, at) => { const out = []; let cur = []; pts.forEach((p, i) => { if (fin(p.y)) cur.push(at(p, i)); else if (cur.length) { out.push(cur); cur = []; } }); if (cur.length) out.push(cur); return out; };
  const pathOf = (pts, at) => runs(pts, at).map((r) => "M" + r.join("L")).join(" ");

  // A smooth line through [x, y] points: a monotone cubic (as d3's curveMonotoneX), so between two periods it never
  // rises above or dips below both of them, and never shows a limit that neither period had.
  function smooth(xy) {
    const n = xy.length;
    if (n < 3) return xy.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join("");
    const d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((xy[i + 1][1] - xy[i][1]) / (xy[i + 1][0] - xy[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {   // Fritsch-Carlson: keep each piece monotone
      if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    let out = `M${xy[0][0]},${xy[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
      const h = (xy[i + 1][0] - xy[i][0]) / 3;
      out += `C${xy[i][0] + h},${xy[i][1] + m[i] * h} ${xy[i + 1][0] - h},${xy[i + 1][1] - m[i + 1] * h} ${xy[i + 1][0]},${xy[i + 1][1]}`;
    }
    return out;
  }

  // Each period's own limits (or near-limit lines, centre, jump limit) as runs of [x, y]: a run breaks at a missing value
  // and where a new level starts, so a smooth line never blends one level's limits into the next.
  function limitRuns(pts, X, sc, keys) {
    const parts = [];
    let cur = [];
    pts.forEach((p, i) => {
      const ok = keys.every((k) => fin(p[k]));
      if ((!ok || p.new_level) && cur.length) { parts.push(cur); cur = []; }
      if (ok) cur.push({ x: X(i), ys: keys.map((k) => sc.y(p[k])) });
    });
    if (cur.length) parts.push(cur);
    return parts;
  }
  const limitPath = (pts, X, sc, key) => limitRuns(pts, X, sc, [key]).map((r) => smooth(r.map((q) => [q.x, q.ys[0]]))).join(" ");

  function normalArea(svg, pts, X, sc, chart) {
    const parts = limitRuns(pts, X, sc, ["lo", "hi"]);
    if (parts.length) {   // each period's own normal, as a smooth band between its limits
      const d = parts.map((r) => {
        const top = smooth(r.map((q) => [q.x, q.ys[1]])), bot = smooth(r.slice().reverse().map((q) => [q.x, q.ys[0]]));
        return `${top}L${bot.slice(1)}Z`;
      }).join(" ");
      svg.append(sv("path", { class: "vds-normal", d }));
    } else if (chart.band) {
      const [a, b] = chart.band;
      svg.append(sv("rect", { class: "vds-normal", x: M.l, y: sc.y(b), width: W - M.l - M.r, height: sc.y(a) - sc.y(b) }));
    }
  }

  // The latest period's lines named at the right edge, as an XMR chart is read: limits, near-limit lines, average.
  // Labels closer than a line apart are pushed apart, so none sits on another.
  function edgeLabels(svg, chart, p, sc, items) {
    const at = items.filter(([k]) => fin(p[k])).map(([k, text, cls]) => ({ y: sc.y(p[k]), text: `${text} ${fmtUnit(chart.unit, p[k], chart.money)}`, cls }));
    at.sort((a, b) => a.y - b.y).forEach((it, i) => { if (i && it.y - at[i - 1].y < 12) it.y = at[i - 1].y + 12; });
    at.forEach((it) => svg.append(sv("text", { class: it.cls, x: W - M.r + 6, y: it.y + 4 }, it.text)));
  }
  const LIMIT_LABELS = [["hi", "Upper limit", "vds-lab-limit"], ["near_hi", "Near-limit", "vds-lab-near"], ["mean", "Average", "vds-lab-center"],
    ["near_lo", "Near-limit", "vds-lab-near"], ["lo", "Lower limit", "vds-lab-limit"]];

  // The coarser grain behind a control chart (a quarter behind its months): the engine's own steps, each with the periods it
  // covers. Drawn as a dashed step on the same axis; a step that covers periods the chart does not draw is left out.
  function contextSteps(chart, n) {
    const c = chart.context && chart.context.points;
    return (c || []).filter((t) => fin(t.y) && Array.isArray(t.covers) && t.covers.length === 2 && t.covers[0] >= 0 && t.covers[1] >= t.covers[0] && t.covers[1] < n);
  }
  function contextLines(svg, steps, X, chart) {
    if (!steps.length) return;
    const own = scaleOf({ from_zero: false }, steps.map((t) => t.y));   // its own scale, filling the plot's height as the monthly line does
    if (!own) return;
    const at = (t) => X((t.covers[0] + t.covers[1]) / 2);   // each step sits in the middle of the periods it covers
    const grain = (chart.context && chart.context.grain) || "coarser grain";
    svg.append(sv("path", { class: "vds-context", d: pathOf(steps, (t) => `${at(t)},${own.y(t.y)}`) }));
    steps.forEach((t) => {
      const dot = sv("circle", { class: "vds-context-dot", cx: at(t), cy: own.y(t.y), r: 3 });
      dot.append(sv("title", {}, `${t.x} (${grain}, its own scale): ${t.shown}${t.provisional ? " · still open" : ""}`));
      svg.append(dot);
    });
    const last = steps[steps.length - 1];   // the latest step is named at its dot, since the dashed line has no axis of its own
    svg.append(sv("text", { class: "vds-context-label", x: at(last) - 6, y: own.y(last.y) - 8, "text-anchor": "end" }, `${last.x}: ${last.shown}${last.provisional ? " so far" : ""}`));
  }

  function line(chart, shade) {
    const pts = chart.points, n = pts.length, X = xAt(n), xmr = shade && pts.some((p) => fin(p.lo));
    const steps = shade ? contextSteps(chart, n) : [];   // the coarser grain: each step held across the periods it covers
    const vals = pts.flatMap((p) => [p.y, p.lo, p.hi]).concat(shade && chart.band ? chart.band : [], shade && chart.center != null ? [chart.center] : []);   // the coarser grain has its own scale: a quarter of cash is three months of it
    const sc = scaleOf(chart, vals);
    if (!sc) return null;
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}` }), stops = [[]];
    axes(svg, chart, sc, n, X, (i) => String(pts[i].x));
    if (shade) normalArea(svg, pts, X, sc, chart);
    contextLines(svg, steps, X, chart);
    if (xmr) {   // each period's own limits (dashed) and near-limit lines (dotted), as smooth lines
      ["lo", "hi"].forEach((k) => svg.append(sv("path", { class: "vds-limit", d: limitPath(pts, X, sc, k) })));
      ["near_lo", "near_hi"].forEach((k) => pts.some((p) => fin(p[k])) && svg.append(sv("path", { class: "vds-near", d: limitPath(pts, X, sc, k) })));
    }
    if (xmr && pts.some((p) => fin(p.mean))) svg.append(sv("path", { class: "vds-center", d: limitPath(pts, X, sc, "mean") }));
    else if (shade && chart.center != null) svg.append(sv("line", { class: "vds-center", x1: M.l, x2: W - M.r, y1: sc.y(chart.center), y2: sc.y(chart.center) }));
    const half = (X(1) - X(0)) / 2 || 20;
    pts.forEach((p, i) => {   // where a new level starts, the limits after it are read from that level
      if (!p.new_level) return;
      const x = Math.max(M.l, X(i) - half);
      svg.append(sv("line", { class: "vds-level", x1: x, x2: x, y1: M.t, y2: H - M.b }), sv("text", { class: "vds-level-text", x: x + 4, y: M.t + 10 }, "new level"));
    });
    if (xmr && M.r > 40) edgeLabels(svg, chart, [...pts].reverse().find((p) => fin(p.lo)), sc, LIMIT_LABELS);
    svg.append(sv("path", { class: "vds-line", d: pathOf(pts, (p, i) => `${X(i)},${sc.y(p.y)}`) }));
    pts.forEach((p, i) => {
      if (!fin(p.y)) return;
      const sig = signalOf(p);
      const d = marker(shapeFor(p), X(i), sc.y(p.y), sig ? 6.5 : chart.emphasis === p.x ? 6 : 4,
        { "data-status": p.status || null, "data-signal": sig ? sig.key : null, "data-maturity": p.maturity || null, "data-source": chart.source || null });
      svg.append(d); stops[0].push({ node: d, text: pointText(p) });
    });
    return { svg, stops };
  }

  // The moving-range chart under an XMR chart: each period's jump from the one before against its average jump and its
  // jump limit (smooth lines, from the periods before it). A jump past its limit is marked in the alert colour.
  function movingRange(chart) {
    const pts = chart.points || [], n = pts.length, X = xAt(n);
    const vals = pts.flatMap((p) => [p.jump, p.jump_hi]).filter(fin);
    if (!vals.length) return null;
    const h = Math.max(140, Math.round(HN * 0.6)), top = M.t, topV = Math.max(...vals) * 1.1 || 1;
    const sc = { y: (v) => top + (1 - v / topV) * (h - top - M.b) };
    const svg = sv("svg", { viewBox: `0 0 ${W} ${h}` }), stops = [[]];
    [0, topV / 2, topV].forEach((v, i) => svg.append(sv("line", { class: i ? "vds-grid" : "vds-axis", x1: M.l, x2: W - M.r, y1: sc.y(v), y2: sc.y(v) }),
      sv("text", { x: M.l - 6, y: sc.y(v) + 4, "text-anchor": "end" }, fmtUnit(chart.unit, v, chart.money))));
    const step = Math.ceil(n / 8);
    for (let i = 0; i < n; i += step) svg.append(sv("text", { x: X(i), y: h - 8, "text-anchor": "middle" }, String(pts[i].x)));
    svg.append(sv("path", { class: "vds-center", d: limitPath(pts, X, sc, "jump_mean") }), sv("path", { class: "vds-limit", d: limitPath(pts, X, sc, "jump_hi") }));
    if (M.r > 40) edgeLabels(svg, chart, [...pts].reverse().find((p) => fin(p.jump_hi)), sc, [["jump_hi", "Jump limit", "vds-lab-limit"], ["jump_mean", "Average jump", "vds-lab-center"]]);
    const jumps = pts.map((p) => ({ x: p.x, y: p.jump, hi: p.jump_hi }));
    svg.append(sv("path", { class: "vds-line vds-mr-line", d: pathOf(jumps, (p, i) => `${X(i)},${sc.y(p.y)}`) }));
    jumps.forEach((p, i) => {
      if (!fin(p.y)) return;
      const over = fin(p.hi) && p.y > p.hi;
      const d = marker("circle", X(i), sc.y(p.y), 3.5, { class: "vds-dot vds-mr-dot", "data-over": over || null });
      svg.append(d);
      stops[0].push({ node: d, text: `${p.x}: a jump of ${fmtUnit(chart.unit, p.y, chart.money)}` + (fin(p.hi) ? ` · limit ${fmtUnit(chart.unit, p.hi, chart.money)}` : "") + (over ? " · past its limit" : "") });
    });
    return { svg, stops };
  }

  function lines(chart, host, rich) {
    // members can lack a period (a region with no deals that month), so the x axis is every period any series has
    const all = chart.series, hidden = host._hidden || (host._hidden = new Set());
    const shown = all.slice(0, 5).filter((q) => !hidden.has(q.name));   // five lines at most (Primer); the rest are in the table
    const xs = [...new Set(all.flatMap((q) => q.points.map((p) => p.x)))], n = xs.length, X = xAt(n);
    const sc = scaleOf(chart, shown.flatMap((q) => q.points.flatMap((p) => [p.y, p.lo, p.hi])));
    if (!sc) return { svg: null, stops: [] };
    const svg = sv("svg", { viewBox: `0 0 ${W} ${H}` }), stops = [];
    axes(svg, chart, sc, n, X, (i) => xs[i]);
    shown.forEach((q) => { if (q.member === chart.focus || q.name === chart.focus) normalArea(svg, q.points, (i) => X(xs.indexOf(q.points[i].x)), sc, {}); });
    shown.forEach((q) => {
      const id0 = identity(q.name), at = (p) => X(xs.indexOf(p.x)), row = [];
      const id = rich ? id0 : { color: id0.color, dash: "", marker: "circle" };   // plain: color and round dots; opts.redundantCues adds dash, marker and triangles
      svg.append(sv("path", { class: "vds-line", d: pathOf(q.points, (p) => `${at(p)},${sc.y(p.y)}`), style: `stroke:${id.color}`, "stroke-dasharray": id.dash || null }));
      const lastAt = q.points.reduce((a, p, i) => (fin(p.y) ? i : a), -1);
      q.points.forEach((p, i) => {
        if (!fin(p.y)) return;
        let d;
        if (!rich) {   // plain: a solid line in the series color, a round dot at every period, a triangle where outside its normal
          d = p.status   // outside its normal: a red triangle outlined in the series color, so the cue is shape as well as color
            ? marker(shapeFor(p), at(p), sc.y(p.y), 3.8, { style: `fill:${alertOf(p)};stroke:${id.color}`, "data-status": p.status, "data-signal": signalOf(p) ? signalOf(p).key : null, "data-maturity": p.maturity || null })
            : marker("circle", at(p), sc.y(p.y), 3.5, { style: `fill:${id.color};stroke:var(--vds-surface)`, "data-maturity": p.maturity || null });
        } else {
          // redundant cues: markers only where they say something (the latest point and any outside its normal; the dash carries
          // the series). The others stay as invisible targets, so hover, touch and the arrow keys still reach every point.
          const quiet = i !== lastAt && !p.status;
          d = quiet
            ? marker("circle", at(p), sc.y(p.y), 5, { class: "vds-dot vds-quiet", style: "fill:transparent;stroke:transparent" })
            : marker(shapeFor(p, id.marker), at(p), sc.y(p.y), 3.6,
              { style: p.status || signalOf(p) ? `fill:${alertOf(p)};stroke:${id.color}` : `fill:${id.color};stroke:${id.color}`, "data-status": p.status || null, "data-signal": signalOf(p) ? signalOf(p).key : null, "data-maturity": p.maturity || null });
        }
        svg.append(d); row.push({ node: d, text: pointText(p, q.name) });
      });
      stops.push(row);
    });
    return { svg, stops };
  }

  function bars(chart) {
    const pts = chart.points.filter((p) => fin(p.y)), row = 28, h = M.t + pts.length * row + 6, label = 120, right = 80;
    const vals = pts.map((p) => p.y), lo = Math.min(0, ...vals), hi = Math.max(0, ...vals) || 1;
    const X = (v) => label + ((v - lo) / (hi - lo)) * (W - label - right);
    const svg = sv("svg", { viewBox: `0 0 ${W} ${h}` }), stops = [[]];
    svg.append(sv("line", { class: "vds-axis", x1: X(0), x2: X(0), y1: M.t - 4, y2: h - 4 }));
    pts.forEach((p, i) => {
      const y = M.t + i * row, x0 = Math.min(X(0), X(p.y)), w = Math.max(1, Math.abs(X(p.y) - X(0)));
      const r = sv("rect", { class: "vds-bar", x: x0, y: y + 3, width: w, height: row - 8, rx: 3, "data-status": p.status || null, "data-source": chart.source || null });
      svg.append(sv("text", { class: "vds-name", x: label - 8, y: y + row / 2 + 3, "text-anchor": "end" }, String(p.x).slice(0, 18)), r,
        sv("text", { class: "vds-val", x: x0 + w + 6, y: y + row / 2 + 3 }, (p.status === "below" ? "▼ " : p.status === "above" ? "▲ " : "") + p.shown));
      stops[0].push({ node: r, text: pointText(p) });
    });
    return { svg, stops };
  }

  function legendKey(chart, host, redraw, rich) {
    const all = chart.series, hidden = host._hidden || (host._hidden = new Set());
    const key = el("div", { class: "vds-key", role: "group", "aria-label": "Series" });
    all.slice(0, 5).forEach((q) => {
      const id0 = identity(q.name), id = rich ? id0 : { color: id0.color, dash: "", marker: "circle" };
      const swatch = sv("svg", { viewBox: "0 0 26 12", width: 26, height: 12, "aria-hidden": "true", class: "vds-swatch" },
        sv("path", { d: "M1,6H25", style: `stroke:${id.color}`, "stroke-dasharray": id.dash || null, class: "vds-line" }), marker(id.marker, 13, 6, 3.2, { style: `fill:${id.color};stroke:${id.color}` }));
      key.append(el("button", { type: "button", class: "vds-key-item", "aria-pressed": !hidden.has(q.name), title: "Show or hide this series",
        onclick: () => { hidden.has(q.name) ? hidden.delete(q.name) : hidden.add(q.name); redraw(); } }, swatch, q.name));
    });
    if (all.length > 5) key.append(el("span", { class: "vds-key-more" }, `and ${all.length - 5} more: see the table`));
    return key;
  }

  function Plot(chart, host, opts) {
    const rich = !!(opts && opts.redundantCues);
    const build = { control: () => line(chart, true), line: () => line(chart, false), lines: () => lines(chart, host, rich), bars: () => bars(chart), funnel: () => bars(chart) }[chart.kind];
    if (!build || !(chart.series || chart.points || []).length) return null;
    // An XMR chart names its lines at the right edge when the card is wide enough; the moving range is drawn under it
    // when the page asks (opts.movingRange). Both are built at the same width and margins as the chart.
    const xmr = chart.kind === "control" && (chart.points || []).some((p) => fin(p.lo));
    const fill = chart.kind !== "bars" && chart.kind !== "funnel";   // bars grow with their rows, not with the room
    const slot = el("div", { class: "vds-svgslot" + (fill ? " vds-fill" : "") }), mrSlot = el("div", { class: "vds-svgslot vds-mr" });
    const make = () => {
      const w = slot.clientWidth || host.clientWidth;
      fit(w > 0 ? w : 640, chart.zoom, 0);
      if (fill && w > 0) {   // the slot is at least its natural height; what it is given beyond that is the spare room
        const k = Math.min(1, w / W);   // a card narrower than the drawing's minimum shows it scaled down, and its box with it
        slot.style.minHeight = Math.round(HN * k) + "px";
        fit(w, chart.zoom, slot.clientHeight / k);
      }
      M.r = xmr && W >= 560 ? 108 : 14;
      const res = build();
      if (res && xmr && opts && opts.movingRange) res.mr = movingRange(chart);
      M.r = 14;
      return res;
    };
    const first = make();
    const initial = first && first.svg ? first : (chart.kind === "lines" ? first : null);
    if (!initial) return null;
    const summaryId = nextId("vds-sum"), summary = el("p", { class: "vds-sr", id: summaryId }, describe(chart));
    host.append(summary, slot, mrSlot);
    const clean = (svg) => {   // the safety net: nothing with a non-number in it is drawn
      for (const node of [...svg.querySelectorAll("*")]) if ([...node.attributes].some((a) => /NaN|Infinity/.test(a.value))) node.remove();
    };
    const draw = (res) => {
      slot.replaceChildren(); mrSlot.replaceChildren();
      if (!res.svg) { slot.append(StateView("empty", "Every series is hidden. Turn one back on.")); return; }
      clean(res.svg);
      slot.append(res.svg);
      Interactive(host, res.svg, res.stops, chart.title || "Chart");
      res.svg.setAttribute("aria-describedby", summaryId);
      if (res.mr) {
        clean(res.mr.svg);
        mrSlot.append(el("p", { class: "vds-mr-title" }, "Moving range: the jump from the period before"), res.mr.svg);
        Interactive(host, res.mr.svg, res.mr.stops, `${chart.title || "Chart"}, moving range`);
      }
    };
    draw(initial);
    if (chart.kind === "lines") host.append(legendKey(chart, host, () => draw(make()), rich));
    if (global.ResizeObserver) {   // drawn while detached, or the card changed width: draw again at the width it has
      let lastW = slot.clientWidth, lastH = slot.clientHeight;
      new ResizeObserver(() => {
        const w = slot.clientWidth, h = slot.clientHeight;
        if (w > 0 && (Math.abs(w - lastW) > 12 || (fill && Math.abs(h - lastH) > 12))) { lastW = w; draw(make()); lastH = slot.clientHeight; }
      }).observe(slot);
    }
    return host;
  }

  // ── Tables: a table for every chart (Primer: preview the data as a table; Carbon: a data table is the way in for what
  // a pointer or a keyboard cannot reach), and its CSV to copy (a page may not start a download, so the text goes to the clipboard).
  function PointsTable(chart) {
    const head = [], rows = [];
    const cell = (text, attrs) => el("td", attrs, text);
    if (chart.series) {   // a series per slice: a column each
      head.push("Period", ...chart.series.map((s) => s.name));
      const xs = [...new Set(chart.series.flatMap((s) => s.points.map((p) => p.x)))];
      xs.forEach((x) => {
        const at = chart.series.map((s) => s.points.find((p) => p.x === x));
        rows.push(el("tr", { "data-maturity": at.some((p) => p && p.maturity) ? "in_flight" : null }, cell(x),
          ...at.map((p) => cell(p ? p.shown : "–", { "data-status": (p && p.status) || null }))));
      });
    } else if (chart.kind === "bars" || chart.kind === "funnel") {
      head.push("Name", "Value");
      (chart.points || []).forEach((p) => rows.push(el("tr", {}, cell(p.x), cell(p.shown, { "data-status": p.status || null }))));
    } else {
      const pts = chart.points || [], limits = pts.some((p) => p.lo != null);
      const signals = limits && pts.some((p) => signalOf(p)), jumps = limits && pts.some((p) => fin(p.jump));
      head.push("Period", "Value", ...(limits ? ["Normal low", "Normal high", "Against its normal"] : []),
        ...(signals ? ["Signal"] : []), ...(jumps ? ["Jump"] : []));
      pts.forEach((p) => {
        const sig = signalOf(p), over = fin(p.jump) && fin(p.jump_hi) && p.jump > p.jump_hi;
        rows.push(el("tr", { "data-maturity": p.maturity || null, "data-signal": sig ? sig.key : null },
          cell(p.x), cell(p.shown, { "data-status": p.status || null, "data-signal": sig ? sig.key : null }),
          ...(limits ? [cell(fmtUnit(chart.unit, p.lo, chart.money)), cell(fmtUnit(chart.unit, p.hi, chart.money)),
            cell(p.maturity === "in_flight" ? "settling" : sig ? sig.words : statusWords(p.status))] : []),
          ...(signals ? [cell(sig ? sig.name : "", { "data-signal": sig ? sig.key : null })] : []),
          ...(jumps ? [cell(fin(p.jump) ? fmtUnit(chart.unit, p.jump, chart.money) + (over ? ` · past ${fmtUnit(chart.unit, p.jump_hi, chart.money)}` : "") : "",
            { "data-signal": over ? "jump" : null })] : [])));
      });
    }
    const table = el("table", { class: "vds-ptable" }, el("caption", { class: "vds-sr" }, `${chart.title || "Chart"}, as a table`),
      el("thead", {}, el("tr", {}, head.map((h) => el("th", { scope: "col" }, h)))), el("tbody", {}, rows));
    table._csv = [head, ...rows.map((r) => [...r.children].map((c) => c.textContent))];
    return el("div", { class: "vds-tscroll", tabindex: "0", role: "region", "aria-label": `${chart.title || "Chart"} table` }, table);
  }

  function pivotCsv(view) {
    const metric = Object.fromEntries(view.metrics.map((m) => [m.id, m.label]));
    const head = [view.rows.dims.join(" / ") || "Total", ...view.columns.leaves.map((l) => [l.period || "Total", ...(view.metrics.length > 1 ? [metric[l.metric]] : [])].join(" · "))];
    const rows = view.rows.nodes.filter((n) => !n.rest).map((n) => [n.level === 0 ? "Total" : n.label, ...n.values.map((v) => (v === null ? "" : v))]);
    return [head, ...rows];
  }
  const csvText = (grid) => grid.map((r) => r.map((c) => { const t = String(c); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }).join(",")).join("\n");

  function CopyCsv(getGrid) {
    const b = el("button", { class: "vds-btn", type: "button" }, "Copy CSV");
    b.addEventListener("click", async () => {
      const text = csvText(getGrid());
      try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
      catch (e) {   // a viewer that refuses the clipboard: show the text to select
        const area = el("textarea", { class: "vds-csv", readonly: true, rows: 6, "aria-label": "CSV" }); area.value = text;
        b.after(area); area.select(); b.textContent = "Select and copy";
      }
      setTimeout(() => { b.textContent = "Copy CSV"; }, 2000);
    });
    return b;
  }

  function DataTable(chart, view) {
    if (view && global.VedhaPivot) {
      const box = el("div", { class: "vds-pivot" });
      global.VedhaPivot.render(box, view, {});
      box._csv = () => pivotCsv(view);
      return box;
    }
    const t = PointsTable(chart);
    t._csv = () => t.querySelector("table")._csv;
    return t;
  }

  // ── ViewSwitch ──────────────────────────────────────────────────────────────────────────────────────────────
  // What the number means: the CI's own definition and the cuts it lists, under the chart. Absent when the model has none.
  function ModelNote(model) {
    if (!model || !(model.definition || (model.dimensions || []).length)) return null;
    const rows = [];
    if (model.definition) rows.push(el("p", { class: "vds-model-def" }, model.definition));
    if ((model.dimensions || []).length) rows.push(el("p", { class: "vds-model-cuts" }, `It can be cut by: ${model.dimensions.join(", ")}`));
    return el("details", { class: "vds-model" }, el("summary", {}, "What this measures"), rows);
  }

  // The metric's latest value, large and in one constant colour, with where it stands against its normal and its move against the
  // period before beneath it (the move takes the engine's good / bad colour). All of it the engine's: the latest point's `shown` and
  // status, the chart's `change` and `change_tone`; nothing is computed or worded here.
  function ValueBlock(chart) {
    if (chart.kind !== "control" && chart.kind !== "line") return null;
    const pts = (chart.points || []).filter((p) => fin(p.y)), last = pts[pts.length - 1], prev = pts[pts.length - 2];
    if (!last || !last.shown) return null;
    const stand = last.maturity === "in_flight" ? `still settling · ${last.x}` : `${statusWords(last.status)} · ${last.x}`;
    return el("div", { class: "vds-value", "aria-label": `${chart.title || "Latest"}: ${last.shown}, ${stand}` },
      el("b", { class: "vds-value-n" }, last.shown),
      el("span", { class: "vds-value-sub" }, stand),
      chart.change ? el("span", { class: "vds-change vds-value-delta", "data-tone": chart.change_tone || null }, chart.change + (prev ? ` vs ${prev.x}` : "")) : null);
  }

  // A headline chart's footer, as the review's compact tile has it: the move against the period before on the left, the
  // coarser grain's latest step on the right ("Q4 2026 $19M · Provisional"). Both are the engine's own text; absent when it sent neither.
  function TileFoot(chart) {
    const steps = (chart.context && chart.context.points) || [], last = steps[steps.length - 1];
    const right = last ? `${last.x} ${last.shown}${last.provisional ? " · Provisional" : ""}` : "";
    if (!right) return null;   // the move against the period before is under the value, in the header
    return el("p", { class: "vds-tilefoot" }, el("span", {}, right));   // the arrow takes the colour of the engine's good / bad
  }

  // What a review covers: the engine's `covers` rows ({label, text}) as a fact list, for a page to place once above or
  // beside the altitudes. Plain text only; it adds no sentence of its own.
  function CoversNote(container, rows) {
    rows = (rows || []).filter((r) => r && r.label && r.text);
    container.replaceChildren();
    if (!rows.length) return 0;
    container.append(el("section", { class: "vds-covers" }, el("h3", { class: "vds-r-h" }, "What this review covers"),
      el("dl", { class: "vds-facts" }, rows.flatMap((r) => [el("dt", {}, r.label), el("dd", {}, r.text)]))));
    return rows.length;
  }

  // The two or three things to read in a flagged section of a review: the engine's `pointers`, each a finding as a bold line with
  // its confidence tag, the engine's sentence, the parts of the CI's read as rows (a segment's or a step's share of the move, drawn
  // as bars from a centre line) and a note when the parts do not add up to the move. Plain text and a bar width; it adds no sentence
  // of its own, and an empty list draws nothing.
  function confTag(conf) {
    if (!conf) return null;
    const [name, ...rest] = String(conf).split(" \u00b7 ");
    return el("span", { class: "vds-tag", "data-conf": name.split(" ")[0].toLowerCase(), title: rest.join(" \u00b7 ") || null }, name);
  }
  // a finding's parts, one bar each from a centre line (the engine's {label, value, bar}: its own shares, the page draws them)
  function partBars(rows) {
    return el("div", { class: "vds-prows", role: "list" }, rows.map((r) => {
      const w = Math.min(Math.abs(Number(r.bar) || 0), 1) * 50;
      return el("div", { class: "vds-prow", role: "listitem" }, el("span", { class: "vds-plab" }, r.label),
        el("span", { class: "vds-pbar", "data-sign": (Number(r.bar) || 0) < 0 ? "neg" : "pos" },
          el("i", { style: "width:" + w + "%;" + ((Number(r.bar) || 0) < 0 ? "right:50%" : "left:50%") })),
        el("b", { class: "vds-pval" }, r.value));
    }));
  }

  function Pointers(container, pointers) {
    const list = (pointers || []).filter((x) => x && x.title);
    container.replaceChildren();
    if (!list.length) return 0;
    container.append(el("ul", { class: "vds-pointers", "aria-label": "What to read in this section" }, list.map((x) =>
      el("li", { "data-kind": x.kind || null }, el("strong", {}, x.title, confTag(x.confidence)),
        x.text ? el("span", { class: "vds-ptext" }, x.text) : null,
        x.rows && x.rows.length ? partBars(x.rows) : null,
        x.note ? el("span", { class: "vds-pnote" }, x.note) : null))));
    return list.length;
  }

  // A flagged section's story: the engine's reading of its findings together (`story`, with `story_by` naming the writer), as one
  // paragraph under the section's finding, tagged as an interpretation when a model wrote it. Plain text; nothing here adds a word.
  function Story(container, text, by) {
    container.replaceChildren();
    if (!text) return 0;
    container.append(el("p", { class: "vds-story" }, text,
      by === "model" ? el("span", { class: "vds-tag", "data-conf": "interpretation", title: "Written from the findings below; every number is theirs" }, "Interpretation") : null));
    return 1;
  }

  // Legend: what the chart marks mean, said once for the whole page instead of under every chart. The charts' own legends,
  // joined without repeats ("shaded: its normal range · red: outside its limits" once, not once per chart).
  // the marks a chart draws, one small symbol each, keyed by the word the engine's legend line starts with
  const LEGEND_MARKS = {   // [tag, attributes] shapes, drawn as SVG nodes (no markup strings)
    "shaded": [["rect", { x: 1, y: 2, width: 20, height: 10, rx: 2, fill: "currentColor", opacity: ".16" }], ["line", { x1: 1, y1: 7, x2: 21, y2: 7, stroke: "currentColor", opacity: ".55" }]],
    "dotted": [["line", { x1: 1, y1: 7, x2: 21, y2: 7, stroke: "var(--vds-signalrule2)", "stroke-width": 1.5, "stroke-dasharray": "2 3" }]],
    "dashed": [["line", { x1: 1, y1: 7, x2: 21, y2: 7, stroke: "currentColor", "stroke-width": 1.5, "stroke-dasharray": "5 3", opacity: ".7" }]],
    "red": [["path", { d: "M11 11 L6 3 L16 3 Z", fill: "var(--vds-signalrule1)" }]],
    "orange": [["path", { d: "M11 11 L6 3 L16 3 Z", fill: "var(--vds-signalrule2)" }]],
    "grey": [["circle", { cx: 11, cy: 7, r: 3.5, fill: "var(--vds-signalrule3)" }]],
    "purple ring": [["circle", { cx: 11, cy: 7, r: 4.5, fill: "none", stroke: "var(--vds-signaljump)", "stroke-width": 2 }]],
    "hollow": [["circle", { cx: 11, cy: 7, r: 3.5, fill: "none", stroke: "currentColor", "stroke-width": 1.5 }]],
  };
  function legendItem(part) {
    const i = part.indexOf(": "), key = i > 0 ? part.slice(0, i) : "";
    const item = el("span", { class: "vds-legitem" }), NS = "http://www.w3.org/2000/svg";
    if (LEGEND_MARKS[key]) {
      const s = document.createElementNS(NS, "svg");
      for (const [k, v] of Object.entries({ viewBox: "0 0 22 14", width: 22, height: 14, "aria-hidden": "true" })) s.setAttribute(k, v);
      for (const [tag, attrs] of LEGEND_MARKS[key]) { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); s.append(n); }
      item.append(s, document.createTextNode(part.slice(i + 2)));
    } else item.append(document.createTextNode(part));
    return item;
  }
  function Legend(container, charts) {
    container.replaceChildren();
    const seen = [];
    for (const c of charts || []) for (const part of String((c && c.legend) || "").split(" \u00b7 ")) if (part && !seen.includes(part)) seen.push(part);
    if (!seen.length) return 0;
    container.append(el("div", { class: "vds-legend vds-pagelegend" }, el("strong", {}, "How to read the charts"), seen.map(legendItem)));
    return seen.length;
  }

  // a finding's parts now against the period before: a pair of bars per part on one scale (the before grey, the now strong), each
  // with its two values and its change. The engine's numbers (`now`, `before`, `change`, and their texts); the page draws, it adds nothing.
  function compareBars(rows, nowLabel, beforeLabel) {
    const top = Math.max(1e-9, ...rows.map((r) => Math.max(Math.abs(Number(r.now) || 0), Math.abs(Number(r.before) || 0))));
    const pct = (v) => Math.min(Math.abs(Number(v) || 0) / top, 1) * 100;
    return el("div", { class: "vds-compare" },
      el("div", { class: "vds-compare-key" }, el("span", { "data-k": "before" }, beforeLabel || "Before"), el("span", { "data-k": "now" }, nowLabel || "Now")),
      rows.map((r) => el("div", { class: "vds-crow" }, el("span", { class: "vds-plab" }, r.label),
        el("span", { class: "vds-cbars" }, el("i", { "data-k": "before", style: "width:" + pct(r.before) + "%" }), el("i", { "data-k": "now", style: "width:" + pct(r.now) + "%" })),
        el("span", { class: "vds-cvals" }, el("small", {}, r.before_text), el("b", {}, r.now_text)),
        el("span", { class: "vds-cchg", "data-sign": r.change < 0 ? "neg" : "pos", "data-tone": r.tone || null }, r.change == null ? "" : (r.change > 0 ? "+" : "\u2212") + Math.abs(Math.round(r.change * 100)) + "%"))));
  }

  // Causes: what moved the metrics that are off their range, under the altitude's name, one card each: the finding's title and
  // tag, the parts that explain it (now against before as bars when the engine gave both, else each part's share), and the
  // engine's line with the metric's own two values. A weekly review gives one short card per altitude, a month or quarter up to three.
  function Causes(container, items) {
    container.replaceChildren();
    if (!items || !items.length) return 0;
    let group = null, last = null;
    for (const x of items) {
      if (x.altitude !== last) { group = el("div", { class: "vds-causegroup" }, el("div", { class: "vds-cause-alt" }, x.altitude)); container.append(group); last = x.altitude; }
      const hasRows = x.rows && x.rows.length;
      group.append(el("article", { class: "vds-cause" },
        x.flag ? el("p", { class: "vds-flagline vds-cause-flag", "data-tone": x.flag_tone || null }, x.flag) : x.metric ? el("div", { class: "vds-cause-why" }, "Why " + x.metric + " is off its range") : null,
        el("h3", { class: "vds-cause-title" }, x.title, confTag(x.confidence)),
        hasRows && x.kind === "comparison" ? compareBars(x.rows, x.now_label, x.before_label) : null,
        hasRows && x.kind !== "comparison" ? el("div", { class: "vds-pointers" }, partBars(x.rows)) : null,
        x.text ? el("p", { class: "vds-cause-text" }, x.text,
          x.by === "model" ? el("span", { class: "vds-tag", "data-conf": "interpretation", title: "Written from the findings; every number is theirs" }, "Interpretation") : null) : null,
        x.note ? el("p", { class: "vds-pnote vds-cause-note" }, x.note) : null));
    }
    return items.length;
  }

  // AskFurther: questions to ask the analyst, each with a button that copies it (a page cannot send them to the chat).
  function AskFurther(container, questions) {
    container.replaceChildren();
    if (!questions || !questions.length) return 0;
    for (const q of questions) {
      const btn = el("button", { class: "vds-btn", type: "button" }, "Copy question");
      btn.addEventListener("click", () => {
        const done = (t) => { btn.textContent = t; setTimeout(() => { btn.textContent = "Copy question"; }, 2200); };
        const sel = () => { const r = document.createRange(); r.selectNodeContents(line); const g = getSelection(); g.removeAllRanges(); g.addRange(r); done("Selected \u00b7 press \u2318/Ctrl+C"); };
        try { navigator.clipboard.writeText(q).then(() => done("Copied \u2713"), sel); } catch (e) { sel(); }
      });
      const line = el("span", { class: "vds-ask-q" }, q);
      container.append(el("div", { class: "vds-ask" }, el("span", { class: "vds-ask-k" }, "Ask Vedha"), line, btn));
    }
    return questions.length;
  }

  function ViewSwitch(mode, onPick) {
    const b = (m, t) => el("button", { type: "button", "aria-pressed": mode === m, onclick: () => onPick(m) }, t);
    return el("div", { class: "vds-seg", role: "group", "aria-label": "View" }, b("chart", "Chart"), b("table", "Table"));
  }

  // ── Controls: one per PivotSpec field (controls.json is the map) ───────────────────────────────────────────
  const GRAINS = ["weekly", "monthly", "quarterly"];
  const dimsOf = (expr) => (expr || "").split(/[\/×+]/).map((s) => s.trim()).filter(Boolean);
  const simple = (expr) => !/[()+]/.test(expr || "");

  function ControlBar(spec, fields, change, allow) {
    const bar = el("div", { class: "vds-controls", role: "group", "aria-label": "Reshape" });
    const edit = (patch) => change({ ...spec, ...patch });
    const chip = (text, remove) => el("span", { class: "vds-chip" }, text,
      remove ? el("button", { type: "button", "aria-label": "Remove " + text, onclick: remove }, "×") : null);
    const label = (name, lookup, key) => ((fields && fields[lookup]) || []).find((x) => x.name === key)?.label || key;
    const control = (name, ...kids) => (allow && !allow.includes(name)) || bar.append(el("div", { class: "vds-control", "data-control": name }, el("span", { class: "vds-lab" }, name), ...kids));
    const select = (options, placeholder, onPick) => el("select", { "aria-label": placeholder, onchange: (e) => { if (e.target.value) onPick(e.target.value); } },
      el("option", { value: "" }, placeholder), options.map((o) => el("option", { value: o.value }, o.label)));

    // MetricPicker
    const metricOpts = ((fields && fields.metrics) || []).filter((m) => !spec.metrics.includes(m.name)).map((m) => ({ value: m.name, label: m.label || m.name }));
    control("Metrics", el("div", { class: "vds-chips" },
      spec.metrics.map((m) => chip(label("m", "metrics", m), spec.metrics.length > 1 ? () => edit({ metrics: spec.metrics.filter((x) => x !== m) }) : null)),
      metricOpts.length ? select(metricOpts, "Add metric", (v) => edit({ metrics: [...spec.metrics, v] })) : null));

    // AxisBuilder: rows nest with "/", columns cross with "×"; an expression with brackets or "+" is shown, not rebuilt
    const rows = dimsOf(spec.rows), cols = dimsOf(spec.columns), used = new Set([...rows, ...cols]);
    const free = ((fields && fields.dimensions) || []).filter((d) => !used.has(d.name)).map((d) => ({ value: d.name, label: d.label || d.name }));
    const well = (name, dims, joiner, key) => {
      const rebuild = (next) => edit({ [key]: next.length ? next.join(joiner) : null });
      const ok = simple(spec[key]) && (dims.length + (key === "rows" ? cols : rows).length < 3 || true);
      control(name, el("div", { class: "vds-chips" },
        ok ? dims.map((d) => chip(label("d", "dimensions", d), (key === "rows" && dims.length === 1) ? null : () => rebuild(dims.filter((x) => x !== d))))
          : chip(spec[key]),
        ok && free.length && used.size < 3 ? select(free, "Add", (v) => rebuild([...dims, v])) : null));
    };
    well("Rows", rows, " / ", "rows"); well("Columns", cols, " × ", "columns");

    // PeriodsToggle, TotalsToggle, PartsToggle, HeatmapToggle
    const check = (name, on, onChange) => control(name, el("label", { class: "vds-check" },
      el("input", { type: "checkbox", checked: on, onchange: (e) => onChange(e.target.checked) }), on ? "on" : "off"));
    check("Periods across", spec.time_columns, (v) => edit({ time_columns: v }));
    check("Totals", spec.totals, (v) => edit({ totals: v }));
    check("Rate parts", spec.include_parts, (v) => edit({ include_parts: v }));
    check("Heatmap", spec.format === "heatmap", (v) => edit({ format: v ? "heatmap" : "none" }));

    // RangeControl
    const t = spec.time || {};
    control("Range", el("div", { class: "vds-chips" },
      el("select", { "aria-label": "Grain", onchange: (e) => edit({ time: { ...t, grain: e.target.value } }) },
        GRAINS.map((g) => el("option", { value: g, selected: g === t.grain }, g))),
      el("input", { type: "date", "aria-label": "Start", value: t.start, onchange: (e) => e.target.value && edit({ time: { ...t, start: e.target.value } }) }),
      "–",
      el("input", { type: "date", "aria-label": "End", value: t.end, onchange: (e) => e.target.value && edit({ time: { ...t, end: e.target.value } }) })));

    // FilterBar: one chip per condition; members come from the field list
    const filters = spec.filters || [];
    const dimsAll = ((fields && fields.dimensions) || []);
    const addFilter = (field, member) => {
      const have = filters.find((f) => f.field === field && f.op === "in" && f.values);
      edit({ filters: have ? filters.map((f) => (f === have ? { ...f, values: [...new Set([...f.values, member])] } : f))
        : [...filters, { field, op: "in", values: [member] }] });
    };
    const memberOf = (field, v) => ((dimsAll.find((d) => d.name === field) || {}).members || []).find((m) => m.value === v)?.label || v;
    let pending = null;
    const picker = el("span", { class: "vds-chips" });
    const drawPicker = () => {
      picker.replaceChildren();
      if (!dimsAll.length) return;
      if (!pending) picker.append(select(dimsAll.map((d) => ({ value: d.name, label: d.label || d.name })), "Add filter", (v) => { pending = v; drawPicker(); }));
      else picker.append(select((dimsAll.find((d) => d.name === pending).members || []).map((m) => ({ value: m.value, label: m.label || m.value })),
        "Pick a value", (v) => addFilter(pending, v)));
    };
    drawPicker();
    control("Filters", el("div", { class: "vds-chips" }, filters.map((f, i) => chip(
      f.values ? `${label("d", "dimensions", f.field)} ${f.op === "not_in" ? "not in" : "is"} ${f.values.map((v) => memberOf(f.field, v)).join(", ")}` : JSON.stringify(f),
      () => edit({ filters: filters.filter((_, j) => j !== i) }))), picker));
    return bar;
  }


  // ── KpiTile and KpiRow: the answer first (Carbon: "the most important information at the top"). A tile is one chart's
  // latest period: the engine's own `shown` value, where it stands against its normal in words and shape, and a quiet
  // sparkline. It adds no number of its own (no change or percent: the engine decides those), only the limits it was sent.
  function KpiTile(chart) {
    const pts = (chart.points || []).filter((p) => fin(p.y));
    if (!pts.length) return null;
    const last = pts[pts.length - 1], X = xAt(pts.length);
    const sc = scaleOf({ from_zero: false }, pts.map((p) => p.y));
    const state = last.status || "in", words = statusWords(last.status) + (last.maturity === "in_flight" ? ", still settling" : "");
    const glyph = last.status === "below" ? "▼" : last.status === "above" ? "▲" : "●";
    const spark = sc && pts.length > 1 ? sv("svg", { class: "vds-spark", viewBox: `0 0 ${W} 56`, preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" },
      sv("path", { d: pathOf(pts, (p, i) => `${X(i)},${4 + (sc.y(p.y) - M.t) / (H - M.t - M.b) * 48}`), class: "vds-spark-line" })) : null;
    const limits = last.lo != null && last.hi != null ? `Normal ${fmtUnit(chart.unit, last.lo, chart.money)} to ${fmtUnit(chart.unit, last.hi, chart.money)}` : "";
    return el("article", { class: "vds-kpi", "data-state": state, "data-source": chart.source || null, "aria-label": `${chart.title}: ${last.shown}, ${words}` },
      el("h3", { class: "vds-kpi-title" }, chart.title || ""),
      el("p", { class: "vds-kpi-value", "data-source": chart.source || null }, last.shown),
      el("p", { class: "vds-kpi-status" }, el("span", { class: "vds-kpi-glyph", "aria-hidden": "true" }, glyph), ` ${words} · ${last.x}`),
      limits ? el("p", { class: "vds-kpi-limits" }, limits) : null, spark);
  }

  function KpiRow(container, charts) {
    const tiles = (charts || []).filter((c) => c.role === "goal").map(KpiTile).filter(Boolean);
    container.replaceChildren(...tiles);
    container.classList.add("vds-kpis");
    return tiles.length;
  }

  // ── Trend: a word-sized line for a card that already states its value (a sparkline in the sense of Tufte, as Carbon's KPI
  // tile, Polaris SparkLine, Apple's Swift Charts with hidden axes and Grafana's stat panel draw it). The agreed marks:
  //   · no axes, no grid, no numbers of its own: the card above it holds the value; the points' own `shown` is all it says
  //   · one line, a quiet 2px stroke, scaled to its own range (never from zero), the same height on every card
  //   · the normal range as a faint band behind it, one step per period (the engine's own limits, as an XMR chart reads them)
  //   · the latest period is the only emphasised point: a filled dot, hollow while `maturity` is in_flight (still settling)
  //   · a period outside its normal is a triangle (down below, up above) in the bad colour, never colour alone (WCAG 1.4.1),
  //     and every mark is at least 3:1 against the card (WCAG 1.4.11)
  //   · a gap in the data is a gap in the line, never a zero; fewer than two periods is not drawn at all (null)
  //   · accessible as one image (WCAG 1.1.1): the role and the engine's `words` are its label, every point has a title
  //     (hover and long-press), and the first and last period are said beneath it. The full chart is where the reading is stepped through.
  // trend: {points: [{x, y, shown, status?, lo?, hi?, maturity?}], words?}  (the card's `trend`; build it in the engine)
  // Trend: a plain line chart of a metric over a few months. Value axis (round ticks, gridlines) on the left, a month under every
  // point, a dot on every month, the latest one emphasised, a month outside its normal range in the bad colour. Hover, touch or
  // arrow keys show a tooltip (month, value, and where it sits). Drawn at the width it is shown at, so dots stay dots.
  // TH is its natural height at the narrowest; wider, it is 0.42 of the width up to 300, so a wide card gets a taller chart and not a
  // long flat one. Its box is at least that, and takes whatever height the card has to spare (a taller neighbour in the row).
  const TH = 168, TM = { l: 46, r: 12, t: 12, b: 26 }, TMIN = 220;
  const trendH = (tw) => Math.max(TH, Math.min(300, Math.round(tw * 0.42)));
  const monthOf = (x) => String(x).split(" ")[0];
  const yearOf = (x) => String(x).split(" ")[1] || "";
  function trendSvg(trend, pts, TW, th) {
    const ys = pts.map((p) => p.y);
    const ticks = ((trend && trend.ticks) || []).filter((t) => fin(t.y));
    let lo = Math.min(...ys, ...ticks.map((t) => t.y)), hi = Math.max(...ys, ...ticks.map((t) => t.y));
    if (lo === hi) { lo -= 1; hi += 1; }
    const iw = TW - TM.l - TM.r, ih = th - TM.t - TM.b;
    const IN = 18;   // the first and last month sit inside the axes, not on them
    const X = (i) => TM.l + IN + (pts.length === 1 ? (iw - 2 * IN) / 2 : (i * (iw - 2 * IN)) / (pts.length - 1));
    const Y = (v) => TM.t + (1 - (v - lo) / (hi - lo)) * ih;
    const svg = sv("svg", { class: "vds-trend-svg", viewBox: `0 0 ${TW} ${th}`, width: TW, height: th, focusable: "false" });
    (ticks.length ? ticks : [{ y: lo, shown: String(lo) }, { y: hi, shown: String(hi) }]).forEach((t) => {
      svg.append(sv("line", { class: "vds-trend-grid", x1: TM.l, x2: TW - TM.r, y1: Y(t.y), y2: Y(t.y) }));
      svg.append(sv("text", { class: "vds-trend-axis vds-trend-ylab", x: TM.l - 8, y: Y(t.y), "text-anchor": "end", "dominant-baseline": "central" }, t.shown !== undefined ? t.shown : String(t.y)));
    });
    const roomy = (iw - 2 * IN) / Math.max(pts.length - 1, 1) >= 46;   // the year only where a label has room for it; the tooltip always says it
    const gap = pts.length > 1 ? (iw - 2 * IN) / (pts.length - 1) : iw, every = Math.max(1, Math.ceil(32 / gap));   // a label needs about 32px: in a narrow card every second or third month is named, the latest always
    pts.forEach((p, i) => {
      if ((pts.length - 1 - i) % every) return;
      const newYear = i > 0 && yearOf(p.x) !== yearOf(pts[i - 1].x);
      svg.append(sv("text", { class: "vds-trend-axis vds-trend-xlab", x: X(i), y: th - 8, "text-anchor": "middle" }, monthOf(p.x) + ((i === 0 || newYear) && roomy ? " " + yearOf(p.x).slice(2) : "")));
    });
    svg.append(sv("path", { class: "vds-trend-line", d: pts.map((p, i) => `${i ? "L" : "M"}${X(i)},${Y(p.y)}`).join(" ") }));
    const stops = [];
    pts.forEach((p, i) => {
      const out = p.status === "below" || p.status === "above", isLast = i === pts.length - 1, settling = p.maturity === "in_flight";
      const g = sv("g", { class: "vds-trend-pt" });
      const hit = sv("circle", { class: "vds-trend-hit", cx: X(i), cy: Y(p.y), r: 14 });
      const dot = marker(out ? shapeFor(p) : "circle", X(i), Y(p.y), out ? (isLast ? 6.5 : 5.5) : isLast ? 5 : 3.8,
        { class: "vds-dot " + (out ? "vds-trend-out" : isLast ? "vds-trend-now" : "vds-trend-mid") + (isLast && settling ? " vds-hollow" : "") });
      g.append(hit, dot); svg.append(g);
      stops.push({ node: g, text: `${p.x}: ${p.shown !== undefined ? p.shown : p.y}` + (out ? ` · ${statusWords(p.status)} range` : "") + (settling ? " · still settling" : "") });
    });
    return { svg, stops };
  }
  function Trend(trend, opts) {
    const pts = ((trend && trend.points) || []).filter((p) => p && p.x !== undefined && fin(p.y));
    if (pts.length < 2) return null;
    const first = pts[0], last = pts[pts.length - 1];
    const said = (trend && trend.words) || `${first.shown !== undefined ? first.shown : first.y} in ${first.x} to ${last.shown !== undefined ? last.shown : last.y} in ${last.x}`;
    const label = `${(opts && opts.label) ? opts.label + ": " : ""}${said}`;
    const fig = el("figure", { class: "vds-trend", role: "group", "aria-label": label });
    let drawnW = 0, drawnH = 0;
    const draw = (w) => {
      const tw = Math.max(TMIN, Math.round(w)), k = Math.min(1, w / tw), nat = trendH(tw);   // k: narrower than the minimum, shown scaled down
      fig.style.minHeight = Math.round(nat * k) + "px";
      const room = fig.clientHeight / k, th = room > nat ? Math.min(520, Math.round(room)) : nat;
      if (tw === drawnW && th === drawnH) return;
      drawnW = tw; drawnH = th;
      const { svg, stops } = trendSvg(trend, pts, tw, th);
      const old = fig.querySelector(".vds-trend-svg");
      if (old) old.replaceWith(svg); else fig.prepend(svg);
      Interactive(fig, svg, [stops], label);
    };
    draw(opts && opts.width ? opts.width : 360);   // until it is in the page and has a width of its own
    if (global.ResizeObserver) new ResizeObserver(() => { if (fig.clientWidth > 0) draw(fig.clientWidth); }).observe(fig);
    return fig;
  }

  // ── Signals in words: what an XMR chart shows ──────────────────────────────────────────────────────────────
  // SignalNotes: one line per rule that fired, strongest first, with the periods it fired on (the engine's own labels).
  function SignalNotes(chart) {
    const pts = (chart.points || []).filter((p) => signalOf(p));
    if (!pts.length) return null;
    return el("ul", { class: "vds-signals", "aria-label": "Signals on this chart" }, Object.entries(SIGNALS).map(([rule, sig]) => {
      const at = pts.filter((p) => p.signal === rule).map((p) => String(p.x));
      if (!at.length) return null;
      const when = at.length > 4 ? `${at.slice(-4).join(", ")} and ${at.length - 4} before` : at.join(", ");
      return el("li", { "data-signal": sig.key }, el("strong", {}, sig.name), ` · ${when}: ${sig.words}`);
    }));
  }

  // SignalBadge: the latest period's signal beside the title ("9 Nov · Rule 1 · strong"); "still settling" while it is open.
  function SignalBadge(chart) {
    const pts = (chart.points || []).filter((p) => fin(p.y)), last = pts[pts.length - 1];
    if (chart.kind !== "control" || !last) return null;
    if (last.maturity === "in_flight") return el("span", { class: "vds-badge", "data-signal": "settling" }, `${last.x} · still settling`);
    const sig = signalOf(last);
    return sig ? el("span", { class: "vds-badge", "data-signal": sig.key }, `${last.x} · ${sig.name}`) : null;
  }

  // ── ChartView: the one component a page places ─────────────────────────────────────────────────────────────
  function ChartView(container, chart, opts) {
    opts = opts || {};
    const canReshape = !!(chart.pivot && opts.pivot);
    const hasJumps = chart.kind === "control" && (chart.points || []).some((p) => fin(p.jump));
    const s = { mode: "chart", edit: false, spec: chart.pivot ? structuredClone(chart.pivot.spec) : null, charts: [chart], view: null,
      state: null, note: null, seq: 0, fields: null, timer: null, good: chart.pivot ? structuredClone(chart.pivot.spec) : null,
      movingRange: false };
    const root = el("section", { class: "vds-chartview", "data-kind": chart.kind || "unknown", "data-role": chart.role || null, "data-zoom": chart.zoom || null, "data-source": opts.source || null });
    container.replaceChildren(root);
    container.classList.add("vds-cell");

    // A review's zoom (full or headline) is laid out here, so it holds in whatever host places the card: the nearest grid the
    // card sits in is given readable tracks (class vds-zoomgrid, see the css), a goal of a full altitude takes a row, and the
    // panel holding that grid takes its own grid's width. Read from the page's computed layout, not from any class name.
    const isGrid = (e) => !!e && getComputedStyle(e).display === "grid";
    function place() {
      if (!(chart.zoom || chart.role) || !root.isConnected) return;   // any chart with a role: goal, driver, input
      let wrap = root, grid = null;
      for (let i = 0; i < 4 && wrap.parentElement && !grid; i++) { if (isGrid(wrap.parentElement)) grid = wrap.parentElement; else wrap = wrap.parentElement; }
      if (!grid) return;   // no grid: the cards stack, one to a row, which reads fine
      grid.classList.add("vds-zoomgrid"); if (chart.zoom) grid.dataset.vdsZoom = chart.zoom;
      wrap.style.gridColumn = chart.role === "goal" ? "1 / -1" : "";   // a goal takes the whole row; drivers and inputs sit two across
      for (let a = grid, i = 0; a.parentElement && i < 4; a = a.parentElement, i++) if (isGrid(a.parentElement)) { a.style.gridColumn = "1 / -1"; break; }
    }
    if ((chart.zoom || chart.role) && global.ResizeObserver) new ResizeObserver(place).observe(root);   // runs when it is attached, and again if a redraw moves it to a new grid

    const fieldsOf = async () => s.fields || (s.fields = typeof opts.fields === "function" ? await opts.fields() : opts.fields || null);

    // The CI sends member names only with rows and columns, so a view can arrive with labels: null and codes as labels
    // ("mid_market"); the field list has the declared names, so the page uses them when the engine's view has none.
    async function named(view) {
      const f = view && await fieldsOf();
      if (!f || !f.dimensions) return;
      const names = {};
      for (const dim of f.dimensions) for (const m of dim.members || []) if (m.label) (names[dim.name] = names[dim.name] || {})[m.value] = m.label;
      for (const n of view.rows.nodes) if (n.dim && names[n.dim] && names[n.dim][n.member] && n.label === n.member) n.label = names[n.dim][n.member];
    }

    async function run(spec) {
      const mine = ++s.seq;
      s.state = { name: "loading", text: "Loading…" }; draw();
      try {
        const reply = await opts.pivot({ spec, base_plan_id: chart.pivot.base_plan_id, with_chart: true });
        if (mine !== s.seq) return;   // the newest edit wins
        if (reply.kind === "limit") { s.spec = structuredClone(s.good); s.state = { name: "refused", text: reply.summary }; return draw(); }   // the control reverts
        const d = reply.details || {};
        s.spec = d.spec || spec; s.good = structuredClone(s.spec); s.view = d.view || null;
        await named(s.view); s.charts = (d.charts && d.charts.length) ? d.charts : s.charts;
        const noRows = s.view && s.view.rows.nodes.every((n) => n.level === 0 || n.rest);
        const notes = [];
        if (s.view && s.view.paging && s.view.paging.listed) notes.push({ name: "capped", text: `Only the first ${s.view.paging.listed.shown} of ${s.view.paging.listed.of} rows are listed: narrow the months or add a filter.` });
        if (!(d.charts && d.charts.length) && JSON.stringify(s.spec) !== JSON.stringify(chart.pivot.spec))   // a connector without with_chart
          notes.push({ name: "stale", text: "The engine sent no chart for this view, so the chart is the original one; the table is current." });
        if (opts.expectAsOf && d.data_as_of && d.data_as_of < opts.expectAsOf) notes.push({ name: "stale", text: `Data is as of ${d.data_as_of}.` });
        s.note = notes;
        s.state = noRows ? { name: "empty", text: "Nothing matches these settings. Remove a filter or widen the range." } : null;
      } catch (e) {
        if (mine !== s.seq) return;
        s.state = { name: "error", text: String(e && e.message || e), retry: () => run(spec) };
      }
      draw();
    }
    const change = (spec) => { s.spec = spec; clearTimeout(s.timer); s.timer = setTimeout(() => run(spec), 250); draw(); };

    function draw() {
      root.replaceChildren();
      const title = el("div", { class: "vds-titles" }, el("h3", { class: "vds-title" }, chart.title || ""), SignalBadge(s.charts[0]));
      const actions = el("div", { class: "vds-actions" },
        hasJumps && s.mode === "chart" ? el("label", { class: "vds-check vds-mr-toggle" }, el("input", { type: "checkbox", checked: s.movingRange,
          onchange: (e) => { s.movingRange = e.target.checked; draw(); } }), "Moving range") : null,
        canReshape ? el("button", { class: "vds-btn", type: "button", "aria-expanded": s.edit, onclick: async () => { s.edit = !s.edit; await fieldsOf(); draw(); } }, s.edit ? "Done" : "Edit") : null,
        ViewSwitch(s.mode, (m) => { s.mode = m; if (m === "table" && canReshape && !s.view) run(s.spec); else draw(); }));
      const value = s.mode === "chart" ? ValueBlock(s.charts[0]) : null;
      root.append(el("div", { class: "vds-head", "data-value": value ? "" : null }, title, actions, value));
      if (canReshape && s.edit) root.append(ControlBar(s.spec, s.fields, change, opts.controls));
      const loading = !!(s.state && s.state.name === "loading");
      const body = el("div", { class: "vds-body", "data-loading": loading, "aria-busy": loading });
      const st = s.state;
      if (loading && s.mode === "table" && !s.view) body.append(Skeleton());
      if (st && st.name !== "loading") body.append(StateView(st.name, st.text, st.retry ? el("button", { class: "vds-btn", type: "button", onclick: st.retry }, "Retry") : null));
      if (s.mode === "chart") {
        s.charts.forEach((c) => {
          const host = el("div", { class: "vds-plot" });
          if (Plot(c, host, { ...opts, movingRange: s.movingRange })) {
            if (c.flag && opts.flag !== false) body.append(el("p", { class: "vds-flagline", "data-tone": c.flag_tone || null }, c.flag));   // the flag, in the engine's words, on top of the chart it is about
            if ((c.notable || []).length && opts.notable !== false) body.append(el("ul", { class: "vds-notable", "aria-label": "Worth noting" }, c.notable.map((t) => el("li", {}, t))));   // the engine's notable points; nothing when it sent none
            body.append(host);
            if (c.legend && opts.legend !== false) body.append(el("p", { class: "vds-legend" }, c.legend));   // append(null) would print "null"; opts.legend false: the page says it once (Legend)
            const notes = SignalNotes(c);
            if (notes) body.append(notes);
          } else if (!st) body.append(PointsTable(c));   // an unknown kind (or no points): a table, never an empty box
        });
        if (!s.charts.some((c) => (c.series || c.points || []).length) && !st) body.append(StateView("empty", "Nothing to draw for this period range."));
        if (s.charts.length === 1 && !s.edit) {
          const foot = chart.zoom === "headline" ? TileFoot(s.charts[0]) : null, note = opts.model === false ? null : ModelNote(s.charts[0].model);
          if (foot) body.append(foot);
          if (note) body.append(note);
        }
      } else {
        const table = DataTable(s.charts[0], s.view);
        if (!(loading && !s.view && canReshape)) body.append(table, el("div", { class: "vds-tools" }, CopyCsv(table._csv)));
      }
      root.append(body);
      const foot = el("p", { class: "vds-notes" });
      if (chart.pivot && chart.pivot.exact === false && s.mode === "table" && s.view)
        foot.append(el("span", { class: "vds-warn", "data-state": "inexact" }, "This table shows the parts behind the chart (its counts, or the metric by member), not the chart's own numbers. "));
      for (const n of s.note || []) foot.append(el("span", { class: "vds-warn", "data-state": n.name }, n.text + " "));
      if (foot.childNodes.length) root.append(foot);
    }
    draw();
    return { redraw: draw, state: s };
  }

  function mount(container, charts, opts) {
    container.replaceChildren();
    return charts.map((c) => ChartView(container.appendChild(el("div")), c, opts));
  }

  global.VedhaDS = { ChartView, CoversNote, TileFoot, Pointers, Story, Legend, Causes, AskFurther, KpiTile, KpiRow, Trend, mount, Plot, PointsTable, DataTable, ViewSwitch, ControlBar, StateView, Skeleton, SignalNotes, SignalBadge, fmtUnit, describe, identity, KINDS, SIGNALS };
})(window);
