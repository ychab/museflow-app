# Decisions waiting for the owner

When a ticket meets a choice that belongs to the owner (business, architecture, navigation and UX rules: ADR 0008)
and that the ticket did not settle, the agent stops and writes it here (ADR 0009).

- `pending/<NNNN>-<slug>.md`: waiting for the owner. `NNNN` is unique across `pending/` and `answered/`.
- `answered/<NNNN>-<slug>.md`: answered; the loop moves the file once the answer is filled in, and the blocked tickets
  resume.

**For the owner:** read the context and the options, write your choice under `## Answer` (a letter, or your own
words), and save. A long-lasting answer may also deserve an ADR; the agent proposes it.

New decisions start from [TEMPLATE.md](TEMPLATE.md).
