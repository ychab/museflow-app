# Mockup tooling (ticket 0003)

Working tools of the clickable mockup, not app code. The canvas
(https://claude.ai/artifact/S6ND8E2NeXi3DBQQT2WqSU) stays the source of truth: the owner may edit it by hand, so read
its files back before regenerating, and carry over any hand edit.

- `gen.py` writes the `V1-*.dc.html` screens of the pages "Parcours vague 1" and "Étape 2 : Profil et statistiques", and
  their entries in `canvas.json`. It reads
  `PlaylistSombre.dc.html`, `NoterEventail.dc.html` and `canvas.json` from `MOCKUP_DIR`.
- `render-rows.sh` renders the page "Parcours vague 1" row by row with headless Chrome. `interactions.html` drives the interactive states
  (upload, wait, swipe, the end of the rating) for a render.

Setup: `MOCKUP_WORK=<scratch>`, `MOCKUP_DIR=$MOCKUP_WORK/canvas/project`. Read `project/*` from the canvas into
`MOCKUP_DIR` (`read_file` with `paths`), copy the type's `artifact-type/dc-runtime.js` there as `support.js`, run
`python3 gen.py`, then `bash render-rows.sh`: the PNGs land in `$MOCKUP_WORK/shots/`. Send only the changed files back,
with `publish_files` in patch mode.
