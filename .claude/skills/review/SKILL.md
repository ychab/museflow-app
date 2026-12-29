---
name: review
description: Runs the reviewer agents a ticket's diff calls for, in fresh contexts, then fixes what they find. Use once the gates are green and the ticket is committed, before its pull request or its merge into the wave.
argument-hint: "[base, origin/main by default]"
---

The base: $ARGUMENTS (`origin/main` if empty; the wave branch for a ticket of a wave).

1. **Who reviews:** `./scripts/reviewers.sh <base>`. Run every reviewer it lists, and no other.
2. **In parallel, in one message:** one Agent call each, `subagent_type` = the reviewer's name. Its prompt gives the base, its
   files as listed, the path of the ticket, and what the change sets out to do in two sentences. In a script: `claude -p --agent <name>`. Nothing else, no hint of
   what to look for: their eyes are fresh only if you do not lend them yours.
3. **One table, the most severe first:** reviewer, severity, file and line, finding, what you do with it.
   - Fix every BLOCKER and WARNING; an INFO when it is cheap and right.
   - Check a finding against the code before fixing it: a reviewer can be wrong. One you reject is answered with the rule or
     the code that contradicts it, and goes in the pull request under "Rejected findings", for the owner.
   - An owner decision it reveals follows "Blocking decisions" of `AGENTS.md`. A flaw outside the ticket is a new ticket.
4. **Again:** the gates after any fix; a reviewer only when the fix reshaped what it reviewed, twice at most.
5. **The pull request** says, for each reviewer: the verdict, the findings, how many were fixed, and the findings about a choice that is the owner's (`AGENTS.md`, Decision rights). It ends with "How to test by hand" (`AGENTS.md`, Manual tests).
