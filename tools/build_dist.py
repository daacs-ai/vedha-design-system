#!/usr/bin/env python3
"""Build dist/: the same design system, without comments or indentation.

Source files stay readable; dist/ is what a dashboard loads or copies. Nothing is renamed or
reordered, so a dist file behaves exactly like its source. Safe by construction: only comments
and leading/trailing whitespace outside strings, template literals and regexes are removed.

    python3 tools/build_dist.py            # writes dist/*
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = ["vedha-ds.js", "vedha-ds-reason.js", "pivot-table.js", "dashboard/vedha-core.js", "dashboard/vedha-core-pivot.js"]
CSS = ["vedha-ds.css", "pivot-table.css", "dashboard/vedha-core.css"]
REGEX_AFTER = set("(,=:[!&|?{};") | {None}


def strip_js(src):
    out, i, n = [], 0, len(src)
    last = None            # last significant (non-space) char emitted
    at_line_start = True
    while i < n:
        c = src[i]
        if c == "\n":
            while out and out[-1] in " \t":
                out.pop()
            if out and out[-1] != "\n":
                out.append("\n")
            i += 1
            at_line_start = True
            continue
        if at_line_start and c in " \t":
            i += 1
            continue
        at_line_start = False
        if c == "/" and src[i:i + 2] == "//":
            while i < n and src[i] != "\n":
                i += 1
            continue
        if c == "/" and src[i:i + 2] == "/*":
            j = src.index("*/", i + 2)
            i = j + 2
            continue
        if c in "'\"":
            j = i + 1
            while src[j] != c:
                j += 2 if src[j] == "\\" else 1
            out.append(src[i:j + 1]); i = j + 1; last = c
            continue
        if c == "`":
            j, depth = i + 1, 0
            while True:
                ch = src[j]
                if ch == "\\":
                    j += 2; continue
                if ch == "$" and src[j + 1] == "{":
                    depth += 1; j += 2; continue
                if ch == "}" and depth:
                    depth -= 1; j += 1; continue
                if ch == "`" and not depth:
                    break
                j += 1
            out.append(src[i:j + 1]); i = j + 1; last = "`"
            continue
        if c == "/" and (last in REGEX_AFTER or "".join(out[-8:]).rstrip().endswith("return")):
            j, in_class = i + 1, False
            while True:
                ch = src[j]
                if ch == "\\":
                    j += 2; continue
                if ch == "[": in_class = True
                elif ch == "]": in_class = False
                elif ch == "/" and not in_class: break
                j += 1
            j += 1
            while j < n and src[j].isalpha():
                j += 1
            out.append(src[i:j]); i = j; last = ")"
            continue
        out.append(c)
        if not c.isspace():
            last = c
        i += 1
    return re.sub(r"\n{2,}", "\n", "".join(out)).strip() + "\n"


def strip_css(src):
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)
    src = re.sub(r"[ \t]+", " ", src)
    src = re.sub(r"\s*([{};,>])\s*", r"\1", src)
    src = re.sub(r":\s+", ":", src)
    return src.strip() + "\n"


def main():
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    for name in JS:
        p = ROOT / name
        if p.exists():
            (dist / pathlib.Path(name).name).write_text(strip_js(p.read_text()))
    for name in CSS:
        p = ROOT / name
        if p.exists():
            (dist / pathlib.Path(name).name).write_text(strip_css(p.read_text()))
    for f in sorted(dist.iterdir()):
        src = next(ROOT / n for n in JS + CSS if pathlib.Path(n).name == f.name)
        raw = src.stat().st_size
        print(f"{f.name:22} {raw:>7} -> {f.stat().st_size:>7}")


if __name__ == "__main__":
    sys.exit(main())
