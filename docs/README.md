# Vedha chart design system

One system for every chart and table on a Vedha dashboard. Not a feature per page: a contract on the engine side, a
component set on the page side, and one map between them (`controls.json`, checked by `tests/test_design_system.py`).

## 1. Layers

| Layer | Owns | Never does |
|---|---|---|
| Engine (`vedha.chart/2`, `PivotSpec`) | what a chart *is*: kind, unit, limits, legend, the pivot that reproduces it | decide how it looks |
| Components (vedha-core-dash template) | how each kind, table, control and state looks and behaves | compute, round, reword, or decide a verdict |
| Page (a dashboard) | which charts, in what order | draw anything itself |

Rules: the page shows the engine's `shown` text and never formats a number (the one exception: a limit has no `shown`, so the normal low and high take the chart's `unit`, in `fmtUnit`); a control edits the spec and calls `pivot`,
it never filters rows itself (sort is the one view-only exception); a new capability starts as a contract field.

## 2. Tokens

`design-system/tokens.json` is the one source, in the W3C Design Tokens Community Group format (2025.10: `$type`, `$value`, the
dark value and the host token as extensions). `make_tokens.py` writes them into `vedha-ds.css`; a test fails if the CSS is
stale. Components use only these, never a literal colour. Where the host has its own token (claude.ai dashboards:
`--color-*`, `--cds-*`) the token reads the host's first and falls back to ours, so a dashboard keeps its theme.

| Role | Token | Contrast (tested, both themes) |
|---|---|---|
| text, secondary text | `fg`, `muted` | 4.5:1 on `surface` |
| outside its normal, caveat, better | `bad`, `warn`, `good` | 4.5:1 as text, 3:1 as marks |
| axes and ticks | `axis` (the text colour mixed into the ground) | 3:1 |
| series 1 to 5 | `series1`..`series5` | 3:1 each; differ in hue and lightness |
| rules, borders | `line` | decorative: carries no meaning |
| header and total rows | `band` (a trace of the text colour) | text on it 4.5:1 |

Marks: normal range = shaded area; centre = dashed line; `in_flight` = hollow dot; emphasis = larger dot. **Color is never
the only cue** when a host sets `redundantCues: true`: series then differ in dash and marker (solid circle, dashed square, dotted diamond, plus, cross), and a point outside
its normal is a triangle (down below, up above) as well as red. A series keeps its color, dash and marker in every chart on
the page (`identity(name)`). By default multi-line charts stay plain (a solid line in the series color and a round dot at every period), which readers preferred on the published dashboard; a host that must not rely on color turns the extra cues on.

## 3. Components

| Component | Props (from the contract) | Notes |
|---|---|---|
| `ChartView` | `chart` | the whole unit: frame, plot or table, controls, states. The only thing a page places |
| `KpiTile`, `KpiRow` | charts with `role: goal` | the answer first: the latest `shown` value, where it stands against its normal in words and shape, the limits it was sent, a quiet sparkline. No number of its own |
| `ChartFrame` | `title`, `legend`, `role`, `zoom` | title, legend line, view switch. `role: goal` spans a row; on a review page `zoom: full` opens a goal to a row with its drivers beside it, `zoom: headline` draws thin with only the title, badge and line. Either way the card lays out the grid it sits in (never narrower than a readable chart, two across at most, one on a narrow page), whatever class names the host uses |
| `TileFoot` | `change`, `context` | on a headline chart: its move on the left, the coarser grain's latest step on the right ("Q4 2026 $19M · Provisional"); absent when the engine sent neither |
| `Pointers` | the panel's `pointers` | `Pointers(container, pointers)`: the findings to read in a section that has a flag (the first flagged metric's moved and where, one for each other flagged metric, a driver when there is room; four at most): what moved (how far, how long it has been outside, where the window began), where (the CI's causal read, each segment's or step's part as bars from a centre line, a note when the parts do not add to the move) and what drove it. Each is a bold line with its confidence tag (Confirmed, Provisional, Interpretation) and the engine's words; a section with nothing off its range has none |
| `Legend` | the charts' own `legend` strings | `Legend(container, charts)`: what the chart marks mean, said once for the page, joined without repeats; pass `legend: false` to `ChartView` so no chart repeats it |
| `Causes` | the view's `causes` | `Causes(container, items)`: the top flag of each flagged altitude, its title, tag and a short reading (tagged Interpretation when a model wrote it) |
| `AskFurther` | the view's `ask` | `AskFurther(container, questions)`: questions to ask the analyst, each with a button that copies it |
| `CoversNote` | the view's `covers` | `CoversNote(container, rows)`: "What this review covers" as a fact list (period, rhythm, what is opened and what is a headline, how ranges are read, what is settling, source); a page places it once, above the altitudes |
| `ContextLine` | `context` | on a control chart: the coarser grain as a dashed line on its own scale, each step at the middle of the periods it `covers` (a quarter behind its months). Nothing is drawn without it |
| `ModelNote` | `model` | folded under the chart as "What this measures": the CI's definition and the cuts it lists. Nothing is drawn when the model has none |
| `ViewSwitch` | `chart.pivot?` | Chart / Table. Choice survives redraws. Table is the pivot when `chart.pivot` exists, else the chart's points |
| `PlotControl` `PlotLines` `PlotLine` `PlotBars` `PlotFunnel` | `chart` | one per `kind`; an unknown kind falls back to `DataTable` of `x` and `shown`, never an empty box |
| `DataTable` | view model or points | sticky header, nested rows, totals, heatmap, sort, scrolls inside its card, never wider than it |
| `Trend` | a card's `trend` | `Trend(trend, {label})`: a plain line chart of a metric over its last few months (the Atlas cards). A value axis on the left with round ticks and light gridlines, a month under every point, a dot on every month, the latest emphasised (hollow while it settles), a month outside its normal range in the bad colour as a triangle. Hover, tap or arrow keys show a tooltip with the month, the value and where it sits. Drawn at the width it is shown at; fewer than two periods draws nothing (`null`). Used with `vds-trend-card`: the card's words on the left, the chart on the right. See "Trend" below |
| `Tooltip` | point | inside the page; `x`, `shown`, status in words |
| `ControlBar` | `chart.pivot.spec` | holds the controls below; hidden when `chart.pivot` is absent |
| `MetricPicker` `AxisBuilder` `PeriodsToggle` `RangeControl` `FilterBar` `TotalsToggle` `PartsToggle` `HeatmapToggle` `SortHeader` `RowToggle` | spec field | one control per spec field; the full mapping is `controls.json` |
| `StateView` | state name | the states in section 4 |

Adding a control means adding a spec field first, then a row in `controls.json`; the test fails until both exist.

## 3a. Trend (the line chart)

`Trend` is a plain line chart for a card that states a value: its last six months, nothing more. It is not an XMR chart: the control-chart band and limits belong to the metric's own review, where they are read; a card only needs to show the direction and let a reader check a month.

- **Axes.** A value axis on the left with three to five round ticks (the engine says them in the metric's own unit, `trend.ticks`) and a faint gridline at each; a month under every point, with the year on the first. Labels are 11px and quiet, the line is the loud thing.
- **Points.** A dot on every month so each can be pointed at; the latest is larger and filled (hollow while it still settles); a month that was outside its normal range is a triangle in the bad colour. A gap is a gap, never a zero.
- **Tooltip.** Mouse, touch and focus show the month, the value, and "below / above its normal range" or "still settling"; arrow keys step through the months (the same interaction as `ChartView`).
- **Layout.** `vds-trend-card` puts the chart below the card's words, so a row of cards is a grid of equal tiles (four across on a wide screen). A card alone in its row has the room, so its words sit left and the chart right. It stacks on a narrow screen. The chart is drawn at the width it is given, so it grows in width, not in dot size.
- **Screen reader.** One group labelled with the engine's `trend.words`; the months are reachable by arrow key.

The engine builds `trend` (`reviews._trend_of`): the last six months the run kept, each with its value, how to say it and whether it was outside range, plus `ticks` and `words`. A card with fewer than two months has no `trend`, and the page draws none.

## 4. States (every component handles all of them the same way)

- `loading`: keep the previous drawing dimmed; never blank the card.
- `empty`: one sentence saying what is missing (no periods in range, filter matches nothing); controls stay usable so it can be undone.
- `error`: the engine's `summary` verbatim and a retry; the previous drawing stays.
- `refused`: a `limit` reply (e.g. a metric that doesn't share cuts). Show its `summary`; it says what to change. The control reverts.
- `capped`: the CI shows at most 200 rows; show the reply's `rows_note`, and say narrowing the range or a filter lifts it.
- `inexact`: `chart.pivot.exact` is false; the table shows the parts, not the chart's numbers, and says so in `--color-warn`.
- `settling`: a point with `maturity: in_flight` is hollow in the chart and italic in the table.
- `stale`: `data_as_of` is older than the page expects; show the date, never hide the data.

## 4a. XMR signals (a `control` chart whose points carry limits)

- Each period's own limits are dashed lines (`--vds-signalrule1`), its near-limit lines dotted (`--vds-signalrule2`), its
  centre solid: each a smooth line through the periods' own values (a monotone curve, so it never shows a limit no
  period had), broken where a new level starts. Where the card is 560px or wider, the latest period's lines are named at the right edge
  ("Upper limit", "Near-limit", "Average", "Lower limit"), pushed apart so none overlaps.
- A point is drawn by the rule the engine says fired (`signal`), strongest first: rule 1 red, a jump a purple ring, rule 2
  orange, rule 3 grey (`--vds-signal*` tokens, 4.5:1 on the surface). Never colour alone: rules 1-3 keep the triangle of
  their side, the tooltip names the rule, and `SignalNotes` under the chart lists each rule that fired with its periods.
- `SignalBadge` beside the title names the latest period's signal ("23 Nov · Rule 1 · strong"), or "still settling".
- A "Moving range" checkbox (off by default) draws the jump chart under it: each period's `jump`, its `jump_mean` (solid
  step) and `jump_hi` (dashed step); a jump past its limit is red.
- `new_level` draws a dashed vertical mark, "new level", where a new level starts.
- The table adds "Signal" and "Jump" columns when any period has one; "Against its normal" says the rule in words.

## 5. Behaviour

- Reshape = edit spec, call `pivot(spec, base_plan_id)`, redraw from `details.view` and, with `with_chart`, `details.charts`.
- Debounce control edits; one call in flight; the newest wins.
- The table and chart of one `ChartView` always show the same period range.
- Keyboard and screen reader: every chart is a focusable group with a written summary (`describe`); arrow keys step through points (Up/Down change series, Home/End jump), the tooltip shows on focus as well as hover and touch, and each step is announced in a live region. Every control and sort header is a button; the table is a real `<table>` with a caption and a focusable scroll region.
- Every chart has a table and a CSV: "Copy CSV" puts the table on the clipboard (a page may not start a download), with a text box to select from when the clipboard is refused.
- A series legend is a row of buttons that show or hide a line; at most five lines are drawn, the rest are in the table.
- Motion respects `prefers-reduced-motion`; forced-colors mode keeps marks visible; a card answers to its own width (container query), so a narrow pane or 200% zoom stays readable.
- Marks: every drawn value keeps its data-source mark so the page's check can trace it.

## 6. What we follow, and from where

| Practice | Source | In ours |
|---|---|---|
| Marks 3:1, text 4.5:1, axes 3:1 against the ground | WCAG 2.2; [Primer data visualization](https://primer.style/product/ui-patterns/data-visualization) | tokens and the contrast test |
| Never color alone: a stroke style and a marker per line | Primer | dash and marker per series, a triangle for out of range |
| At most five lines, five stacked segments, ten bars | Primer | five lines drawn, the rest in the table |
| Legend when more than one series; label directly where possible | Primer, [Carbon chart anatomy](https://carbondesignsystem.com/data-visualization/chart-anatomy/) | legend buttons; bars carry their values |
| Preview the data as a table, download as CSV | Primer | Chart / Table switch, Copy CSV |
| Tooltip on hover **and focus**, repeating the values | Carbon | all three, with an announcement |
| Keyboard navigation, a written description, screen-reader announcements | [Highcharts accessibility module](https://highcharts.com/docs/accessibility/accessibility-module-feature-overview), shadcn/ui `accessibilityLayer` | arrow keys, `describe`, live region |
| The same color for the same data across a dashboard | Carbon dashboards | `identity(name)` |
| Most important first, the same layout and legend position for every chart | Carbon dashboards | `role: goal` takes a row; one card layout |
| Chart config separate from data; series colors as CSS variables per theme | shadcn/ui charts | `vedha.chart/2` is the config, `--vds-series*` the variables |
| Tokens as data in an interchange format | [W3C DTCG format 2025.10](https://www.designtokens.org/TR/third-editors-draft/format/) | `tokens.json` |
| Compact by default, no scrolling at 200% zoom; describe trends in text | [Smashing: accessibility-first charts](https://www.smashingmagazine.com/2022/07/accessibility-first-approach-chart-visual-design/) | container query, `describe` |

Open for the engine: the limits (`lo`, `hi`, `band`) carry no `shown`, so the page formats them from `unit` and can differ by a rounding digit from the engine's own sentence (481.65K reads $481.7K here, $481.6K in the headline). The contract should send `lo_shown` and `hi_shown`.

Not adopted: sonification (Highcharts) and zoom or brush tools (Carbon's toolbar): neither fits a read-and-reshape dashboard yet.

## 7. Where it lives

`design-system/` in this repo is the implementation, framework-free so any page (the claude.ai dashboard template, vedha-render,
the Vedha app) can load it:

| File | What |
|---|---|
| `tokens.json`, `make_tokens.py` | the tokens (W3C DTCG format) and the script that writes them into the CSS |
| `vedha-ds.css` | the generated token block and every component's style |
| `vedha-ds.js` | `VedhaDS`: `ChartView`, `Plot` (one per kind), `PointsTable`, `ViewSwitch`, `ControlBar`, `StateView`, `fmtUnit` |
| `vedha-ds-reason.js` | `RunView`, `PlanView` and their parts (`AnswerCard`, `ThinkingPath`, `Assumptions`, `Trust`, `DecisionBar`, `LastTime`, `Trail`): the thinking around the charts, section 10 |
| `pivot-table.js` / `.css` | the pivot grid (`VedhaPivot`), the table a pivot's view model draws |
| `fixtures.js` | one engine chart per kind and state (`make_fixtures.py` builds it with the engine's own code) |
| `gallery.html` | every component against the fixtures, with a mock engine that refuses, errors and returns nothing so every state can be seen; serve the folder (`python3 -m http.server -d design-system`) |

A page does `VedhaDS.ChartView(container, chart, {pivot, fields, expectAsOf})`; `pivot` is however the page reaches the
engine's `pivot` tool.

## 8. Conformance

- Contract side: `tests/test_design_system.py` (every kind has a component, every spec field a control or engine-only, every state is named here and handled in the library, the fixtures are valid engine charts), plus `views.chart_problems` on every chart.
- Reasoning side: every field of the engine's run view and plan view is drawn by a component or declared not drawn, with the reason (`reasoning.json`, checked in the same test file).
- Component side: the gallery. A change to a component is accepted when every card in it still draws and every state can be reached.

## 9. Rollout

1. Done: this spec, the map, the library and the gallery (the controls and states were exercised against the mock engine; not yet against the real CI from a page).
2. Next: the claude.ai dashboard template loads `vedha-ds.*` in place of its own chart code (Raj); the won-deals dashboard's table patch goes away.
3. Then: run the controls against the real `pivot` tool from a published dashboard, one field at a time.
4. Retire page-local drawing code.

Open: which controls are in v1; whether `ControlBar` stays behind "Edit" (as built) or shows by default; the 200-row cap for nested pivots over long ranges.

## 10. The thinking: how a run and a plan are drawn

Vedha does not answer with a chart; it works a decision through: what it understood, the questions it asks in order, why each
answer led to the next, where it stops, the option it points to, and what that rests on. The charts are the evidence inside
that. This layer draws the thinking itself, from the engine's `run_view` and `plan_view` (`reasoning/views.py`), and decides
nothing: every sentence is the engine's, the only words the page adds are fixed labels. The map is `reasoning.json`.

| Principle | In the components |
|---|---|
| The answer first, in the engine's words | `AnswerCard` opens a run: the option, the finding, why, then lever, owner, watch, check by. KPI tiles stay for dashboards that are not a decision |
| No option is not a pick | when `answer.option` is null the card says "The evidence points to none of the options." in a dashed frame; never a recommendation, never a colour that reads as one |
| Show the order of thought | `ThinkingPath`: numbered steps on a rail, each with its question, its finding, an optional "Why this step", its charts as evidence, and the engine's own line for where it led ("So step 2 asks: ...", "So the run stops here: ...") |
| The path at a glance | `Trail` lists the steps taken as links to their cards |
| Say what was assumed | `Assumptions` marks each inferred item "assumed" in words, with the engine's evidence for it; `PlanView` puts it before the plan |
| Say what it rests on | `Trust`: checks with pass or fail in words, how many numbers trace to a source, what was ruled out, caveats, what was **not covered**, and what each number is pinned to |
| Say what held last time | `LastTime`: last period's call, what was watched, whether it moved, the outcome |
| The decision stays the owner's | `DecisionBar` marks the run's pick "the run points here" and lists the options and records nothing; the page has no way to record a choice |
| A plan is read before it runs | `PlanView`: understood, how it was read, the order of questions (what each looks at and decides between), what each answer would set going, what is not covered; the approve button exists only with `opts.approve`, and is never pressed for the owner |

States: a step that did not run shows its status ("not needed", "could not run") with a dashed number; a failed check is a red
word as well as a colour; an engine list with nothing in it draws no heading. All of it is a real list or heading in reading order,
with no information carried by colour alone, and answers to the card's own width.

Open: the engine does not yet send the plan's dashboard `preview` or the `persona_conflict` in a form the page can draw (both
declared not drawn); a step's `signals` (the flags on its charts) are not shown; the step's own `numbers` appear only when it
has no chart.
