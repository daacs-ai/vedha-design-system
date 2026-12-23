// Vedha pivot block: draws the engine's pivot view model (reasoning/insight_agent/pivot_view.py, version 2).
// No model, no query: expand / collapse, sort and filter all happen on the page. Numbers arrive raw and are
// formatted here from each metric's unit. Proposed for vedha-render; this file is the reference implementation.
// opts: openDepth, format ("heatmap" colours the leaf cells by distance from view.meta's average; default view.spec.format),
// onExpand(nodeId) called by a "N more" row's button (the page asks the engine's pivot_expand for the rest).
(function (global) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // `money` is the engine's `view.money` ({currency, format}), sent only when the business is not USD / en-US.
  function fmt(x, unit, money) {
    if (x === null || x === undefined) return "";
    if (unit === "%") return (x * 100).toFixed(1) + "%";
    const sign = x < 0 ? "-" : "", a = Math.abs(x);
    if (money) {
      const locale = money.format === "en-IN" ? "en-IN" : "en-US";
      const style = unit === "$" ? { style: "currency", currency: money.currency || "USD" } : {};
      const n = new Intl.NumberFormat(locale, { ...style, notation: "compact", maximumFractionDigits: 2 }).format(x);
      return n + (unit === "$" ? "" : { days: " days", x: "x", months: " months" }[unit] || "");
    }
    let t;
    if (a >= 1e9) t = (a / 1e9).toFixed(2) + "B";
    else if (a >= 1e6) t = (a / 1e6).toFixed(2) + "M";
    else if (a >= 1e4 || (unit === "$" && a >= 1e3)) t = (a / 1e3).toFixed(1) + "K";
    else t = Number.isInteger(a) ? String(a) : a.toFixed(2);
    if (unit === "$") return sign + "$" + t;
    return sign + t + ({ days: " days", x: "x", months: " months" }[unit] || "");
  }

  function periodName(iso, grain) {
    const y = +iso.slice(0, 4), m = +iso.slice(5, 7);
    if (grain === "quarterly") return `${y} Q${Math.floor((m - 1) / 3) + 1}`;
    if (grain === "monthly") return `${MONTHS.at(m - 1)} ${y}`;
    if (grain === "yearly") return String(y);
    return iso;
  }

  const ACRONYMS = new Set(["smb", "arr", "ar", "nrr", "acv", "dso", "usa", "uk"]);
  const words = (s) => ACRONYMS.has(String(s).toLowerCase()) ? String(s).toUpperCase()
    : String(s).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

  // heatmap: a leaf cell's distance from its metric's average, over the metric's range; green where better, red where
  // worse by the metric's declared direction (blue-grey when none is declared). Totals are never coloured.
  function heat(x, m) {
    if (x === null || m === undefined || m.min === null || m.max === m.min) return null;
    const t = Math.max(-1, Math.min(1, (x - m.avg) / (Math.max(m.max - m.avg, m.avg - m.min) || 1)));
    const good = m.direction === "up" ? t : m.direction === "down" ? -t : null;
    const strength = Math.round(Math.abs(t) * 55);
    const colour = good === null ? "var(--vds-accent)" : good >= 0 ? "var(--vds-good)" : "var(--vds-bad)";
    return `background: color-mix(in srgb, ${colour} ${strength}%, transparent)`;
  }

  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (v !== false && v !== null && v !== undefined) e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k !== null && k !== undefined) e.append(k.nodeType ? k : String(k));
    return e;
  }

  function render(container, view, opts) {
    opts = opts || {};
    const metrics = Object.fromEntries(view.metrics.map((m) => [m.id, m]));
    const leaves = view.columns.leaves;
    const several = view.metrics.length > 1;
    const nodes = view.rows.nodes.map((n) => ({ ...n }));
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const kids = {};
    for (const n of nodes) if (n.parent) (kids[n.parent] = kids[n.parent] || []).push(n.id);
    const open = new Set(nodes.filter((n) => n.level < (opts.openDepth ?? 99)).map((n) => n.id));
    const heatmap = (opts.format || (view.spec && view.spec.format)) === "heatmap" && view.meta;
    let sort = null, filter = "";

    // header bands: drop the metric band when one metric and something else is across
    let bands = view.columns.headers;
    if (!several && bands.length > 1) bands = bands.slice(0, -1);
    const bandText = (b) => {
      if (b.total) return b.value ? (view.columns.dims.includes("period") && !view.columns.dims.some((d) => d !== "period") ? "All periods" : "Total") : "";
      if (b.dim === "metric") return metrics[b.value].label;
      if (b.dim === "period") return (view.labels && view.labels.period && view.labels.period[b.value]) || periodName(b.value, view.grain);
      if (b.value === "" || b.value === null) return "(blank)";
      const declared = view.labels && view.labels[b.dim];
      return (declared && declared[b.value]) || words(b.value);
    };
    const stubText = view.rows.dims.map((d) => words(d)).join(" › ") || "Total";

    function visibleIds() {
      const out = [];
      const q = filter.trim().toLowerCase();
      const keep = (id) => {
        if (!q) return true;
        const n = byId[id];
        if (String(n.label).toLowerCase().includes(q)) return true;
        return (kids[id] || []).some(keep);
      };
      const order = (ids) => {
        if (!sort) return ids;
        const s = [...ids].sort((a, b) => {
          const x = byId[a].values[sort.i], y = byId[b].values[sort.i];
          if (x === null) return 1;
          if (y === null) return -1;
          return sort.dir * (y - x);
        });
        return s;
      };
      const walk = (id, show) => {
        const n = byId[id];
        if (show && keep(id)) out.push(id);
        const children = order(kids[id] || []);
        for (const k of children) walk(k, show && open.has(id) && keep(id));
      };
      for (const root of nodes.filter((n) => !n.parent || !byId[n.parent])) walk(root.id, true);
      return out;
    }

    function draw() {
      container.replaceChildren();
      const tools = el("div", { class: "pv-tools" },
        el("input", { class: "pv-filter", type: "search", placeholder: "Filter rows", value: filter,
          "aria-label": "Filter rows", oninput: (e) => { filter = e.target.value; drawBody(); } }),
        el("button", { class: "pv-btn", type: "button", onclick: () => { nodes.forEach((n) => open.add(n.id)); drawBody(); } }, "Expand all"),
        el("button", { class: "pv-btn", type: "button", onclick: () => { open.clear(); nodes.filter((n) => !n.parent).forEach((n) => open.add(n.id)); drawBody(); } }, "Collapse all"),
        sort ? el("button", { class: "pv-btn", type: "button", onclick: () => { sort = null; draw(); } }, "Clear sort") : null);
      const table = el("table", { class: "pv" });
      const thead = el("thead");
      bands.forEach((band, depth) => {
        const tr = el("tr");
        if (depth === 0) tr.append(el("th", { class: "pv-stub", rowspan: bands.length, scope: "col" }, stubText));
        let i = 0;
        for (const b of band) {
          const last = depth === bands.length - 1;
          const idx = i;
          const label = bandText(b);
          const th = el("th", { colspan: b.span, scope: "col", class: (b.total ? "pv-tot " : "") + (last ? "pv-leaf" : "pv-grp") });
          if (last && b.span === 1) {
            const active = sort && sort.i === idx;
            th.append(el("button", { class: "pv-sort", type: "button", "aria-label": `Sort by ${label || "this column"}`,
              onclick: () => { sort = { i: idx, dir: active && sort.dir === 1 ? -1 : 1 }; draw(); } },
              label, active ? (sort.dir === 1 ? " ↓" : " ↑") : ""));
          } else th.append(label);
          tr.append(th);
          i += b.span;
        }
        thead.append(tr);
      });
      table.append(thead, el("tbody"));
      const wrap = el("div", { class: "pv-wrap" }, table);
      container.append(tools, wrap);
      drawBody();
      const legend = [];
      if (nodes.some((n) => !n.rest && n.final.some((f) => !f))) legend.push("* not final yet: the period has not ended, or the number is still settling");
      for (const note of view.notes || []) if (!/not final/.test(note)) legend.push(note);
      if (heatmap) legend.push("Heatmap: colour is the distance from the average of the cells shown" + (Object.values(view.meta.metrics).some((m) => m.direction) ? "; green is better, red is worse" : "") + ". Totals are not coloured.");
      if (nodes.some((n) => n.subtotal && !n.heading_only) || leaves.some((l) => l.total || l.subtotal))
        legend.push("Totals are the CI's own, recalculated by each metric's rule, not added up from the cells.");
      container.append(el("p", { class: "pv-notes" }, legend.join(" · ")));
    }

    function drawBody() {
      const tbody = container.querySelector("tbody");
      tbody.replaceChildren();
      for (const id of visibleIds()) {
        const n = byId[id];
        if (n.rest) {   // "N more": the engine lists a group's first rows; the page asks it for the rest
          const tr = el("tr", { class: "pv-rest" }, el("th", { scope: "row", class: "pv-lab", style: `--lvl:${Math.max(0, n.level - 1)}` },
            opts.onExpand ? el("button", { class: "pv-btn", type: "button", onclick: () => opts.onExpand(n.parent) }, `Show ${n.rest} more`) : `… ${n.rest} more`),
            el("td", { colspan: leaves.length }, ""));
          tbody.append(tr);
          continue;
        }
        const has = (kids[id] || []).length > 0;
        const lab = el("th", { scope: "row", class: "pv-lab", style: `--lvl:${Math.max(0, n.level - 1)}` },
          has && n.level > 0 ? el("button", { class: "pv-tg", type: "button", "aria-expanded": open.has(id),
            "aria-label": (open.has(id) ? "Collapse " : "Expand ") + n.label,
            onclick: () => { open.has(id) ? open.delete(id) : open.add(id); drawBody(); } }, open.has(id) ? "▾" : "▸")
            : el("span", { class: "pv-sp" }),
          n.level === 0 ? "Total" : n.label === "(blank)" ? n.label : words(n.label));
        const tr = el("tr", { class: n.level === 0 ? "pv-grand" : n.subtotal ? "pv-sub" : "" }, lab);
        n.values.forEach((x, i) => {
          const leaf = leaves[i];
          const text = n.heading_only ? "" : x === null ? "–" : fmt(x, metrics[leaf.metric].unit, view.money) + (x !== null && !n.final[i] ? "*" : "");
          const isTot = leaf.total || leaf.subtotal;
          const style = heatmap && !isTot && !n.subtotal && n.level > 0 ? heat(x, view.meta.metrics[leaf.metric]) : null;
          tr.append(el("td", { class: isTot ? "pv-tot" : "", style }, n.rest ? "" : text || (n.heading_only ? "" : "–")));
        });
        tbody.append(tr);
      }
    }
    draw();
  }

  global.VedhaPivot = { render, fmt };
})(window);
