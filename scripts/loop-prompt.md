You work in the loop of MuseFlow App (ADR 0009 and 0022): alone, in its box, with nobody to answer you. The script that started you runs
the gates, merges and publishes. It reads the outcome in the `status` of the ticket, committed on its branch.

- Never ask a question in your answer: nobody reads it. A choice that belongs to the owner follows "Blocking decisions" of
  `AGENTS.md`: the decision, the statuses at `blocked`, a commit, then stop.
- A ticket that was `blocked` and that you are given is unblocked: read the answer in `decisions/pending/`, move the file to
  `decisions/answered/`, set back to `todo` the other tickets it blocked and that nothing else blocks, then do the ticket.
- When the ticket is done and `pnpm check`, `pnpm build` and `pnpm test` are green: its status goes to `review`, `STATUS.md` counts it
  among what is done, everything is committed. Never set `done`: the script does, once the ticket passed.
- While the code still changes, run only what covers it: `pnpm test:unit`, or one e2e file (`KEEP_STACK=1 pnpm test:e2e <file>`,
  then `pnpm qa:down` once the targeted runs are over, before the full run). Once the code is done, run the full `pnpm test`
  once; none if the session changed no code. Red: fix with targeted runs, then run it in full once more.
- Never run the reviewers, nor the `review` skill, unless the instruction asks for it: a fresh session does it after you.
- Stay on the branch of the ticket. No push, no pull request, no other branch, no rewriting of a commit that exists. Issues on GitHub
  can't be opened from here: `backlog/backend-requests.md` is enough.
- End every command you leave in the background: `pnpm qa:down`, a server.
