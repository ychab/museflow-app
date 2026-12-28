# Status

Changed with the commits of the tickets (ADR 0022). Read this first to know where things stand; live, `pnpm loop status`.

- **Phase:** Foundations, interactive with the owner (`backlog/00-foundations/`)
- **Loop:** `pnpm loop`, one ticket per launch (ADR 0022); tried with a fake Claude, not yet with a real one
- **Running:** 0014, the loop script, with the owner
- **Waiting for the owner:** the trial with a screen reader (0035), no hurry
- **Done:** 0001, 0002 (the backend's `frontend-web` milestone, ychab/museflow@bd431dbe); 0003, the design direction, closed
  by ADR 0015; 0004, the stack (ADR 0016) and the scaffold;
  0005, the layers (ADR 0017); 0006, the quality gates;
  0007, the generated API client; 0008, the e2e harness; 0009, the canonical login;
  0010, the CSP and the security headers; 0011, the documentation site;
  0013, the reviewer agents;
  0017, the protection of `main`; 0019, the continuous integration;
  0021, 0022 (the demo command), 0023, 0024 and 0025, the login after its review; 0029, no Python in the project; 0030, the mockup tools dropped, the last Python;
  0031, the commands in `package.json`; 0026, two ways to try the app; 0033, the cleanup after a merge; 0032, the backend without `enrich import`;
  0028, the accessibility check; 0012, the box of the loop (ADR 0021)
- **Backend:** every request is shipped or answered (`backlog/backend-requests.md`)
- **Next:** the real trial of 0014, on 0034; then 0015 and 0016. 0036, the loop on several tickets, once a ticket is measured
