"""The design system's own checks: tokens and contrast, the generated CSS, and what the components draw. Run: python -m pytest tests."""
import json
import subprocess
from pathlib import Path

import pytest

DS = Path(__file__).parent.parent


def _tokens():
    import importlib.util
    spec = importlib.util.spec_from_file_location("make_tokens", DS / "make_tokens.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def _rgb(hex_):
    h = hex_.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _lum(rgb):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (c(v) for v in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def _ratio(a, b):
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def _resolved(mode):
    """Every token's colour in a mode, with the mixed ones (axis, band) worked out as color-mix does, in sRGB."""
    mt = _tokens()
    toks, out = mt.tokens(), {}
    for name, tok in toks.items():
        ext = tok.get("$extensions", {}).get("vedha", {})
        if tok.get("$type", "color") == "dimension" or name.startswith("dimension."):
            continue
        out[name.replace("color.", "")] = _rgb(ext.get("dark", tok["$value"]) if mode == "dark" else tok["$value"]) if not ext.get("mix") else None
    for name, tok in toks.items():
        mix = tok.get("$extensions", {}).get("vedha", {}).get("mix")
        if mix:
            a, b = (out[n] for n in mix["of"])
            p = mix["pct"] / 100
            out[name.replace("color.", "")] = tuple(round(a[i] * p + b[i] * (1 - p)) for i in range(3))
    return out


@pytest.mark.parametrize("mode", ["light", "dark"])
def test_every_token_pair_meets_its_contrast_in_both_themes(mode):
    colors = _resolved(mode)
    pairs = json.loads((DS / "tokens.json").read_text())["contrast"]["pairs"]
    for fg, bg, need in pairs:
        got = _ratio(colors[fg], colors[bg])
        assert got >= need, f"{mode}: {fg} on {bg} is {got:.2f}:1, needs {need}:1"


def test_the_css_token_block_is_what_tokens_json_makes():
    mt = _tokens()
    css = (DS / "vedha-ds.css").read_text()
    assert mt.generated() in css, "run python3 make_tokens.py"
    assert "--vds-series1" in css and "color-mix(in srgb" in css


def test_series_differ_in_more_than_color():
    js = (DS / "vedha-ds.js").read_text()
    assert "DASHES" in js and "MARKERS" in js and "tri-down" in js          # dash, marker and a shape for out-of-range
    assert 'role", "group"' in js and "aria-roledescription" in js and "ArrowRight" in js and "aria-live" in js   # keyboard and screen reader
    assert "Copy CSV" in js and "<caption" not in js and "caption" in js     # a table and its CSV for every chart
    series = json.loads((DS / "tokens.json").read_text())["color"]["series"]
    assert len([k for k in series if not k.startswith("$")]) == 5


def test_a_kpi_tile_adds_no_number_of_its_own():
    js = (DS / "vedha-ds.js").read_text()
    a = js.index("function KpiTile"); b = js.index("function KpiRow")
    body = js[a:b]
    assert "last.shown" in body and 'role === "goal"' in js            # the engine's value, for goal charts only
    assert "delta" not in body and "change" not in body.lower().replace("statuswords", "")   # no change or percent worked out on the page


def test_the_page_says_only_what_the_engine_said_about_a_decision_and_a_missing_answer():
    js = (DS / "vedha-ds-reason.js").read_text()
    assert "none of the options" in js                               # no option is said as no option, never as a pick
    assert not any(w in js.lower() for w in ("has been recorded", "was saved", "we saved", "kept your"))   # the engine says if it stored it
    assert "r.summary" in js                                         # a decision's or approval's outcome is the engine's reply
    assert "opts.approve" in js and "opts.decide" not in js          # no button unless the page wires the engine call
    css = (DS / "vedha-ds.css").read_text()
    reason = css[css.index("the reasoning layer"):]
    import re
    assert not re.search(r"#[0-9a-fA-F]{3,8}\b|rgba?\(", reason), "the reasoning styles use tokens only"


def test_a_reviews_layout_is_the_cards_own_and_assumes_no_host_class():
    js, css = (DS / "vedha-ds.js").read_text(), (DS / "vedha-ds.css").read_text()
    assert "vds-zoomgrid" in css and "vds-zoomgrid" in js and "getComputedStyle" in js   # read from the page's layout
    assert ".vd-charts" not in css and ".vd-panels" not in css and ":has(" not in css      # no host's class name, no selector guess
    zoom = [l for l in css.splitlines() if l.startswith(".vds-zoomgrid")]
    assert zoom and all("repeat(2, minmax(0, 1fr))" in zoom[0] for _ in [0]) and "auto-fill" not in zoom[0]   # two across at most, never packed four


def test_a_headline_chart_has_a_footer_and_a_review_has_a_covers_note():
    js, css = (DS / "vedha-ds.js").read_text(), (DS / "vedha-ds.css").read_text()
    for name in ("TileFoot", "CoversNote"):
        assert name in js.split("global.VedhaDS = {")[1], name   # placeable alone
    assert ".vds-tilefoot" in css and ".vds-covers" in css
    assert "innerHTML" not in js.split("function CoversNote")[1].split("function ViewSwitch")[0]   # the engine's text is text


def test_a_flagged_sections_pointers_are_drawn_from_the_engines_text():
    js, css = (DS / "vedha-ds.js").read_text(), (DS / "vedha-ds.css").read_text()
    assert "Pointers" in js.split("global.VedhaDS = {")[1] and ".vds-pointers" in css
    assert "innerHTML" not in js.split("function Pointers")[1].split("function ViewSwitch")[0]


def test_the_review_parts_are_drawn_as_the_engines_text_and_a_legend_is_said_once():
    js, css = (DS / "vedha-ds.js").read_text(), (DS / "vedha-ds.css").read_text()
    exported = js.split("global.VedhaDS = {")[1]
    assert all(n in exported for n in ("Story", "Legend", "Causes", "AskFurther")) and ".vds-cause" in css and ".vds-ask" in css
    assert "innerHTML" not in js.split("function Legend")[1].split("function ViewSwitch")[0]
    assert "opts.legend !== false" in js   # a chart's own legend can be left to the page


def test_a_charts_notable_points_are_drawn_as_the_engines_list_and_nothing_when_empty():
    js = (DS / "vedha-ds.js").read_text()
    assert "c.notable" in js and "(c.notable || []).length" in js and "vds-notable" in (DS / "vedha-ds.css").read_text()
    assert "c.explain" not in js and "innerHTML" not in js.split("vds-notable")[1].split("body.append(host)")[0]


def test_a_changes_arrow_takes_the_colour_of_the_engines_tone():
    js, css = (DS / "vedha-ds.js").read_text(), (DS / "vedha-ds.css").read_text()
    assert "chart.change_tone" in js and 'vds-change[data-tone="good"]' in css and 'vds-change[data-tone="bad"]' in css


def test_a_flag_line_sits_above_its_chart_and_a_cause_says_which_metric_it_explains():
    js, css = (DS / "vedha-ds.js").read_text(), (DS / "vedha-ds.css").read_text()
    assert "c.flag" in js and "vds-flagline" in css and "vds-cause-why" in css and '"Why " + x.metric' in js


def test_a_chart_shows_its_latest_value_large_with_its_standing_and_its_move_beneath():
    js = (DS / "vedha-ds.js").read_text(); css = (DS / "vedha-ds.css").read_text()
    assert "function ValueBlock" in js and "vds-value-n" in js and "chart.change_tone" in js
    assert ".vds-value-n" in css and 'vds-value-delta[data-tone="good"]' in css
    assert "color: var(--vds-fg)" in css.split(".vds-value-n {")[1].split("}")[0]   # the number's colour is constant: only the move is toned


def test_the_design_system_ships_the_trend_component_and_documents_it():
    js, css = (DS / "vedha-ds.js").read_text(), (DS / "vedha-ds.css").read_text()
    assert "function Trend(" in js and "Trend, mount" in js
    assert all(c in css for c in (".vds-trend-line", ".vds-trend-grid", ".vds-trend-now", ".vds-trend-out", ".vds-trend-card"))
    assert "`Trend`" in (DS / "docs" / "README.md").read_text()


def test_the_semantic_model_view_also_reads_a_cards_model():
    js = (DS / "dashboard" / "vedha-core.js").read_text()
    loader, fill = js.split("function fillModel")[0], js.split("function fillModel")[1].split("function render")[0]
    assert "model: cd.model ? JSON.stringify(cd.model)" in loader        # a card's model reaches its row
    assert "r.kind === 'card'" in fill and "r.workflow" in fill          # and fills the same cards a chart's does
    assert "innerHTML" not in fill


def test_money_takes_the_engines_currency_and_stays_usd_without_it():
    src = (DS / "vedha-ds.js").read_text()
    fn = src[src.index("  const NF = {};"):src.index("  const statusWords")]
    pivot = (DS / "pivot-table.js").read_text()
    pv = pivot[pivot.index("  function fmt(x, unit, money) {"):pivot.index("  function periodName")]
    js = ("const fin = Number.isFinite;" + fn + pv + 'const inr = { currency: "INR", format: "en-IN" };'
          'console.log([fmtUnit("usd", 32000000, inr), fmtUnit("usd", 4010000), fmtUnit("usd", 250000, inr),'
          ' fmt(32000000, "$", inr), fmt(4010000, "$")].join("|"))')
    out = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout.strip()
    assert out == "₹3.2Cr|$4.01M|₹2.5L|₹3.2Cr|$4.01M"
