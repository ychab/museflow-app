---
title: "0019. Starlight builds the documentation site: no Python in the repository"
---

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** owner

## Context
The site of ADR 0012 was built by Zensical, the backend's tool: a frontend repository then needed Python and `uv` beside
pnpm. The owner wants a frontend project that follows the habits of the JavaScript world, not those of the backend.

## Decision
[Starlight](https://starlight.astro.build/), the documentation theme of Astro (a generator of static sites), builds the
site. It lives in `website/`, a pnpm workspace package (a folder with its own dependencies, under the same lockfile): Astro's `src/` is not the app's. The pages stay in `docs/`, where GitHub reads them;
`website/src/content/docs` is a symbolic link to it, because Starlight and its link checker look for them there.

## Alternatives
- **VitePress**: reads `docs/` without a link, but on 2026-12-27 its stable version (1.6) is on Vite 5, and 2.0 is in alpha.
- **Docusaurus**: the heaviest, for some thirty pages.
- **Keep Zensical**: nothing to migrate, but two ecosystems to install and update.

## Consequences
- One package manager, one lockfile.
- Each page carries its title in a frontmatter, the block between `---` at its top.
- Three plugins do what Starlight does not: the `.md` links, their check, the Mermaid diagrams. `mermaid` stays on 12
  until `astro-mermaid` takes 13.
- Starlight is at version 0: a minor version may break. The build and its link check run on each update, not a look at
  the pages.
- A clone on Windows needs symbolic links turned on in Git.
