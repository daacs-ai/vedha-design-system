# Proposal: `vedha.view/1`, one declared shape for every page the engine hands a dashboard

Status: draft for Raj and Nidhi. Author: Kruthin. Nothing here is built; section 6 says what it would take.

## 1. What we found

The engine already hands every page the same shape, almost. `owner_view` (reasoning/views.py) says it normalises "whichever
builder made the page: a decision's run, a saved question, a review, the map or a canvas", and `question_view`, the
reviews and the map all build `{stage, title, subtitle, badge, answer, panels[], checks, gaps, history, next}` like a run.
What is missing is not a wrapper, it is a **declaration**:

| Today | Problem |
|---|---|
| `details.view` is built by six functions (`run_view`, `question_view`, `plan_view`, `intent_view`, reviews.py twice) | no one document says what a page can rely on; each page reads the code |
| `published.py` publishes `vedha.dashboard/1` for the reply, `vedha.chart/2` for each chart | the `view` between them, the part a page draws, has no schema and no version |
| the plan view has its own shape (`understood`, `scope`, `chain`, `approve`) | a page needs a second reader for it |
| `review`, `map`, `canvas` replies without a run return only `{stage, title, badge, plan_id}` | a page can only say the title |
| fields drift: reviews send `due`, `refreshed`, `history`; runs send `path`, `decide`, `last_period`, `traced` | a page cannot tell optional from absent from forgotten |

(This corrects what I said earlier: the engine does not send a different shape per reply type; it sends nearly one shape, undeclared.)

## 2. The proposal

Declare the view the page draws as **`vedha.view/1`**, a versioned schema in `reasoning/published.py` beside
`vedha.dashboard/1` and `vedha.chart/2`, checked by `published.check` on every reply that carries a view. Same discipline as
the chart contract: additive changes only inside a version; a new version when a field changes meaning.

```
view = {
  schema:   "vedha.view/1",
  kind:     "run" | "question" | "review" | "map" | "canvas" | "plan" | "intent" | "note",
  stage, title, subtitle, badge,                       // the header, always present
  plan_id?, version?, run_id?, period?, data_as_of?,   // ids the page hands back to the engine
  answer?, panels?[], checks?[], gaps?[], ruled_out?[], warnings?[], pins?[], history?[],
  last_period?, decide?, next?, narrative?, path?[], traced?,   // what a run, question, review or map has
  understood?[], scope?, chain?, changes?[], approve?,          // what a plan has
  card?, note?                                                  // a plain note: words only
}
```

Rules:

1. **Every text is the owner's words** (what `owner_view` already guarantees), and every number is a `shown` string. A page formats nothing.
2. **`kind` says which parts to expect; a field is either present with content or absent**, never `null` for "not applicable" except `answer.option`, where `null` means "the evidence points to no option" and is drawn as that.
3. **Panels are one shape for all kinds**: `{n, title, status, finding, because?, branch?, reasoning?, charts[], numbers?[], cards?[], move?, added?}`, each chart `vedha.chart/2`.
4. **An unknown `kind`, or a missing part, degrades to the header and the engine's `summary`**, never a blank page. A page must survive a `vedha.view/2` it does not know.
5. **A kind with no page today (review, map, canvas) is still a view**, so the day a page exists it needs no engine change.

## 3. What each kind carries

| kind | built by | answer | panels | extra |
|---|---|---|---|---|
| `run` | `run_view` | the option the run points to | one per question step, with `branch` | `path`, `decide`, `last_period`, `traced`, `pins`, `ruled_out` |
| `question` | `question_view` | no option, no lever (says so) | one per evidence step | `narrative`, period rule |
| `review` | `reviews.py` | "look at what's off first" or "everything inside range" | one per metric group | `history`, `due`, `refreshed` |
| `map`, `canvas` | `reviews.py` | same | one per goal or scope | `history` |
| `plan` | `plan_view` | none | none | `understood`, `scope`, `chain`, `approve` |
| `intent` | `intent_view` | none | none | `understood`, `question` (with `choices`) |
| `note` | `view_of` fallback | none | none | `card` or the summary |

## 4. The page side

`vedha-ds-reason.js` gets one entry point, `View(container, view, opts)`, which dispatches on `kind` to the components that
exist (`RunView`, `PlanView`, plus the parts) and falls back as in rule 4. `reasoning.json` becomes one map per kind, checked
against the engine's builders by the same test, so a new field fails until it is drawn or declared not drawn. A host places
`View` and nothing else, as it places `ChartView` today.

## 5. What this buys, and what it does not

- Buys: one reader for every dashboard; a conformance test per builder; the design system's rules (answer first, no option is not a pick, assumed marked in words, what it rests on) apply to a review or the map without per-page work; Raj's template and vedha-render can load one library.
- Does not buy: hand-built dashboards that bypass the engine, or a visual redesign. It does not change what the engine decides.

## 6. Work, in order

| # | Work | Owner | Size |
|---|---|---|---|
| 1 | Write `ViewV1` (pydantic) in `published.py`, generate `reasoning/schemas/vedha.view.1.schema.json`, have `published.check` validate it | Engine (Kruthin) | S |
| 2 | Add `schema` and `kind` to the six builders; conformance test per builder against recorded replies | Engine | S |
| 3 | Make `review`, `map`, `canvas` replies without a run return a real view (panels from the dashboard they already build) | Engine | M |
| 4 | `View` dispatcher and one map per kind in `reasoning.json` | Design system (Kruthin) | S |
| 5 | Send `lo_shown`/`hi_shown` on chart limits; pass `with_chart` in the connector's `pivot` tool | Engine and connector | S |
| 6 | Template adopts `vedha-ds.*` and `View`; retire page-local chart code | Raj | M |
| 7 | Deploy to the box; republish one dashboard per kind and compare | Kruthin | S |

Steps 1 to 5 can land in one PR without breaking any page: `schema` and `kind` are new fields, nothing is renamed.

## 7. Questions for Raj and Nidhi

1. Does the template read `details.view` or `details.run` and `details.explanation` directly? If it reads the latter, `kind: run` must also keep those fields until it moves.
2. Are `review`, `map` and `canvas` meant to get a page? If not, step 3 is skipped and they stay notes.
3. Should `plan` and `intent` be `vedha.view/1` kinds, or stay on their own schema because Claude (not a page) is their reader today?
4. Does CI validate published schemas on the box's replies (Nidhi), so a bad view fails before a page sees it?

## 8. Risks

- A strict schema on a view the template reads loosely can start rejecting replies that work today: ship it as a warning in `published.check` for one release, then enforce.
- `kind: run` carrying both the old fields and the new ones doubles the reply size; the chart points are already the bulk, so measure before adding anything.
- Two owners of one contract (engine and template): the schema file is the source, and a change to it needs both a test and Raj's review.
