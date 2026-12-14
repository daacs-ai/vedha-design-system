# vedha-design-system

The Vedha chart and page design system: components (`vedha-ds.js`, `vedha-ds-reason.js`, `pivot-table.js`), styles
(`vedha-ds.css`, `pivot-table.css`) and tokens (`tokens.json`, turned into the CSS by `make_tokens.py`). Drawing code
only: it never computes, rounds or rewords what the Vedha engine sends.

- `docs/README.md`: the system (layers, tokens, components, states). Start here.
- `docs/controls.json`, `docs/reasoning.json`: the map from the engine's contract to the components.
- `docs/vedha-view-proposal.md`: the `vedha.view/1` shape a page draws.

Use it from a page or a chat widget with a pinned commit:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/daacs-ai/vedha-design-system@<commit>/vedha-ds.css">
<script src="https://cdn.jsdelivr.net/gh/daacs-ai/vedha-design-system@<commit>/vedha-ds.js"></script>
```

Change a token in `tokens.json`, run `python3 make_tokens.py`, then `python -m pytest tests`. The reasoning engine
(`daacs-ai/Reasoning_Engine`) pins this repo as a submodule at `design-system/` and checks its own contract against it.
Fixtures built from engine data live in the engine repo, not here.
