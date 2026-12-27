---
id: "0029"
title: No Python in the repository
epic: 00-foundations
status: todo
owner_only: false
depends_on: []
decisions: []
---

## Context
The owner wants no Python in a frontend repository: no `pyproject.toml`, no `uv`. Two things use it: the documentation
site (Zensical) and the mockup tools of ticket 0003. The site keeps what ADR 0012 asks for, only the tool changes.

## What a trial showed (2026-12-27)
Starlight 0.43.4 on Astro 7.5.3, over a copy of `docs/`: 31 pages built, the `.md` links left as written, a broken link
and a broken anchor both fail the build, a Mermaid diagram renders.

- Starlight and `starlight-links-validator` assume `src/content/docs/`: a symbolic link from there to `docs/` works. A
  content loader that reads `docs/` directly builds the pages, then the validator refuses every good link.
- `astro-rehype-relative-markdown-links` (`collectionBase: false`) turns the `.md` links into page URLs.
- Astro 7 runs rehype plugins only with `markdown.processor: unified(…)` from `@astrojs/markdown-remark`.
- `astro-mermaid` asks for `mermaid` 12, not 13.
- `sharp`'s build script stays blocked, the build does without.
- Astro caches the rendered pages: after a change of plugin, remove `.astro` and `node_modules/.astro`.

Not tried: the live reload of the dev server through the symbolic link.

## Plan
1. The site in its own folder and pnpm workspace package (`website/`): Astro's `src/` must not meet the app's.
2. Each page's H1 becomes its `title` in the frontmatter; no backticks in a title, the menu shows them as written.
3. The menu of `zensical.toml` becomes Starlight's `sidebar`; `adr/TEMPLATE.md` stays out of the site.
4. `make docs-serve`, `docs-build` and `install`, `ci.yml`, `docs.yml`, `renovate.json`, `scripts/reviewers.sh`,
   `.gitignore`, `README.md` and `AGENTS.md` follow; `pyproject.toml`, `uv.lock` and `zensical.toml` go.
5. An ADR records the tool.
6. `gen.py` becomes `gen.mjs`, run by `pnpm exec node`; `render-rows.sh` takes its screenshots with Playwright, already
   a dependency, instead of Python and Chrome. From the same canvas files, the old and the new `gen` write the same
   screens and the same `canvas.json`.

## Done when
- The repository holds no `.py` file, no `pyproject.toml`, no `uv.lock`, and nothing calls `python` or `uv`.
- `make install` then `make lint` pass on a machine without `uv`.
- `make lint` fails on a broken link and on a broken anchor.
- The published site has the same menu as before and shows its diagrams, and the pages still read well on GitHub.
- `gen.mjs` writes the same files as `gen.py` did from the same inputs.
