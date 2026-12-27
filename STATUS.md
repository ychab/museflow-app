# Status

Kept up to date by the loop (ADR 0009). Read this first to know where things stand.

- **Phase:** Foundations, interactive with the owner (`backlog/00-foundations/`)
- **Loop:** not built yet
- **Running:** nothing
- **Waiting for the owner:** nothing
- **Done:** 0001, 0002 (the backend's `frontend-web` milestone, ychab/museflow@bd431dbe); 0003, the design direction, closed
  by ADR 0015; 0004, the stack (ADR 0016) and the scaffold;
  0005, the layers (ADR 0017); 0006, the quality gates;
  0007, the generated API client; 0008, the e2e harness;
  0010, the CSP and the security headers; 0011, the documentation site;
  0017, the protection of `main`; 0019, the continuous integration
- **Backend:** every request up to entry 28 is shipped or answered; 29 and 30 have
  their issues
  (`backlog/backend-requests.md`)
- **Next:** the backend fixed ychab/museflow#637 (ychab/museflow@75fb9a37): move `api/BACKEND_SHA` there and drop the
  workaround, `tests/e2e/compose.yml`. Then 0009, the canonical login, on the owner's go; it also drops the `^src/api/` exception of the `dead-code` rule
  (`.dependency-cruiser.mjs`)
