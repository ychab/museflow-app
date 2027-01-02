# Status

Changed with the commits of the tickets (ADR 0022). Read this first to know where things stand; live, `pnpm loop watch`.

- **Phase:** Foundations are done (`backlog/00-foundations/`); wave 1 is accepted (`backlog/01-walking-skeleton/`)
- **Loop:** `pnpm loop`, one ticket or the ready ones of a wave (ADR 0024, 0026, 0029); 0034, 0020, 0039, 0042 and 0043 went through it; its floors on the quota are done (0089), the one of the 5 hours lowered to 60% is in review (0092), and so are `/qa` and `/pr` (0093), the strict limits that replace it, 70% of the 5 hours and 80% of the week, read from the launch, are done (0096), its live screen is in review (0090), its tree too (0091); `pnpm loop stats` is in review (0097), fewer full test runs in its sessions (0098) are to do
- **Running:** nothing
- **Waiting for the owner:** the launch of wave 1; one ticket followed with `pnpm loop watch` (0090), the tree read once with `pnpm loop tree` (0091); a first part of wave 1 taken to `main` with `/qa 1`, then `/pr 1` (0093); the trial with a screen reader (0035) and the notifications on real phones (0063), in `backlog/99-later/`, toward the end of the project; what is shown when a second profile fails to build (0069)
- **Done:** 0001, 0002 (the backend's `frontend-web` milestone, ychab/museflow@bd431dbe); 0003, the design direction, closed
  by ADR 0015; 0004, the stack (ADR 0016) and the scaffold;
  0005, the layers (ADR 0017); 0006, the quality gates;
  0007, the generated API client; 0008, the e2e harness; 0009, the canonical login;
  0010, the CSP and the security headers; 0011, the documentation site;
  0013, the reviewer agents;
  0017, the protection of `main`; 0019, the continuous integration;
  0021, 0022 (the demo command), 0023, 0024 and 0025, the login after its review; 0029, no Python in the project; 0030, the mockup tools dropped, the last Python;
  0031, the commands in `package.json`; 0026, two ways to try the app; 0033, the cleanup after a merge; 0032, the backend without `enrich import`;
  0028, the accessibility check; 0012, the box of the loop (ADR 0021); 0014, the loop script (ADR 0022);
  0034, a broken security policy fails a test; 0015, `AGENTS.md` v1 and `tests/AGENTS.md`;
  0038, the tests as specifications;
  0020, the offline banner; 0039, a screen that cannot load says so;
  0016, the wave review (ADR 0023), tried on wave 0;
  0037, no ticket during a trial of the loop; 0041, what got stuck in the first wave;
  0042, a screen for an address the app does not know; 0043, the title of a screen that breaks;
  0036, the loop runs tickets one after the other, proved by 0042 and 0043;
  0027, the place of an error on a wide screen;
  0045, the backend with the default profile (ychab/museflow@40613d21);
  0046, the four entries and the frame of the screens;
  0044, the page "Your data" and its link from the registration;
  0047, the AI budget in sight and its screen;
  0048, Spotify connected before anything else;
  0049, Discover on the first day and how to ask for the history file;
  0050, the import of the history file, with its progress;
  0051, a running job followed on Discover, and the mark of its end;
  0052, the build of the taste profile;
  0053, the taste profile read on Profile;
  0054, a discovery playlist asked for and followed until ready;
  0055, the screen of the playlist: its tracks, their reason and the way to Spotify
- **Backend:** two requests to open, 31, a history upload longer than the token lasts, and 32, moods among the genres (`backlog/backend-requests.md`)
- **Next:** wave 1, the walking skeleton: 14 tickets, 0056 to 0062, 0064 to 0068, 0070 and 0018, for the loop. Parallel tickets are 0040, later
