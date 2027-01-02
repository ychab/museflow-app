---
name: wave
description: Takes a wave from its last ticket to its merge - the report in its pull request, the owner's tests, his feedback turned into tickets, the end of its epic. Use when no ticket of the wave is ready any more, when the owner has feedback on it, or before he checks it out.
argument-hint: "<the number of the wave> [read]"
---

The arguments, `$ARGUMENTS`: the number `<N>` of the wave, maybe followed by `read`. The wave is `wave/<N>`, a local branch (ADR 0023). **End every step with "Your turn" and the exact
commands**, or the question he must answer.

## Read what comes from the box, before any checkout
Before **every** `git switch wave/<N>`, and before the report, follow [`read.md`](read.md) with `<tip>` =
`git rev-parse wave/<N>`. Switch only while that command still gives `<tip>`: if not, read again.

With `read`, stop there. If a branch `qa/<N>-…` exists, a part of the wave is under test (ADR 0028): it comes first, with `/qa <N>`.
Otherwise look where the wave stands, say it in one line, then go to that step:

- a line without an arrow in `waves/<N>/FEEDBACK.md`, or feedback in his message: **3**;
- he says the wave is good: **4**;
- otherwise, or after fix-ups: **1**.

## 1. The report
Read the diff as above, then the rest from the branch too (`git show wave/<N>:…`), with nothing checked out.

1. The tickets of the wave: those whose files changed in `git diff main...wave/<N> -- backlog`. Those of a part already merged
   (`/qa`, `/pr`) are not in it: say in one line that they are on `main`. If one is not `done`, or `pnpm loop tree`
   still marks one `●`, say so first and ask whether to go on without it.
2. Write the report in `.logs/wave-<N>.md`, in English, for a reader who knows no JavaScript:
   - **What you can do now:** the journeys, not the files.
   - **What Claude read:** its conclusion, and over the whole wave (`main...wave/<N>`, not the last read alone) what he had to allow,
     and what changed in what runs outside the app (scripts, configurations, dependencies), in a few words.
   - **How to test by hand:** the steps of the tickets, put together in one walk, on a phone's size and on a desktop.
   - **For you to judge:** from `## Review` and `## Dead end`, the findings rejected and why, those about a choice that is
     his, what was given up.
   - **Fixed since your feedback:** after fix-ups only.
   - **Cost:** the weighted tokens of each ticket, from `.logs/loop/usage.csv`. Never the share of his quota: the pull request is public.
3. Show it to him, and ask for his go to push `wave/<N>` and open its pull request on `main`, or update it. Update with
   `gh api -X PATCH "repos/{owner}/{repo}/pulls/<number>" -F body=@.logs/wave-<N>.md`: `gh pr edit` fails on this repository.

## 2. His tests
Once it is published, the diff is read, and what it asks him is allowed:

1. `git switch wave/<N>`. If it is missing, create `waves/<N>/FEEDBACK.md`, with its title only (`# Wave <N>: feedback`).
2. End with the steps to test, `pnpm install` and the commands that the **How to test by hand** of the tickets name (`pnpm qa`
   is not always enough: a fix may need the built app). He types them on his machine, and the box wrote those tickets: keep to the
   `pnpm` scripts of `package.json`, and show any other command apart, as one to read first. Then this reminder: **"Note what you see as you go: tell me here, or
   write one line each in `waves/<N>/FEEDBACK.md`. Then `/wave <N>` again; if all is good, tell me so."**

## 3. His feedback
Having nothing to report is a normal outcome: never suggest a line.

1. Follow [`feedback.md`](feedback.md). Fix nothing here: what must change is a ticket.
2. Commit on `wave/<N>`, then `git switch main`: the loop can't move a branch that is checked out.
3. End with `pnpm loop <NNNN>` for each new ticket of the wave, then `/wave <N>`. With none, go to step 4.

## 4. The end
1. On `wave/<N>`: the epic goes to `done`, unless it keeps tickets for later: ask him then. `STATUS.md` says what comes next. Commit, with
   `waves/<N>/FEEDBACK.md`, or delete it if it is still empty: `/post-merge` refuses an uncommitted file.
2. Ask for his go to push. He merges the pull request himself, once it is green: end with its link, and `/post-merge` right after, with
   `wave/<N>` left checked out.
