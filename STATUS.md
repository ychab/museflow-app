# Status

Kept up to date by the loop (ADR 0009). Read this first to know where things stand.

- **Phase:** Foundations, interactive with the owner (`backlog/00-foundations/`)
- **Loop:** not built yet
- **Running:** nothing
- **Waiting for the owner:** entry 30 of `backlog/backend-requests.md`, to turn into a backend issue: the API refuses the
  app's origin. A workaround is in place on the e2e stack. Publishing the docs on GitHub Pages
- **Done:** 0001, 0002 (the backend's `frontend-web` milestone, ychab/museflow@bd431dbe); 0003, the design direction, closed
  by ADR 0015; 0004, the stack (ADR 0016) and the scaffold;
  0005, the layers (ADR 0017); 0006, the quality gates;
  0007, the generated API client; 0008, the e2e harness;
  0010, the CSP and the security headers; 0011, the documentation site
- **Backend:** every request up to entry 28 is shipped or answered; 29 and 30 are to propose
  (`backlog/backend-requests.md`)
- **Next:** 0009, the canonical login, on the owner's go; it also drops the `^src/api/` exception of the `dead-code` rule
  (`.dependency-cruiser.mjs`)
