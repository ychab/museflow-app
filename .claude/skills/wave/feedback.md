# Turn what he saw into tickets

For `/wave` and `/qa`, in `waves/<N>/FEEDBACK.md`.

1. Write in the file what he said in the chat, one line each. Translate into English what is not, his own lines included, and
   take out any real data: the repository is public.
2. Check each line against the app and the code, then show one table: his line, what you found, what you propose. A bug or a change
   of mind is a ticket, `todo`, in the epic of the wave, or in a later one if it can wait; a choice he has not made is a question
   to ask him now; a question gets its answer.
3. On his go, write the tickets. The number comes after the highest of **every** branch, as the loop writes tickets on the wave
   meanwhile: `for b in $(git for-each-ref --format='%(refname)' refs/heads refs/remotes); do git ls-tree -r --name-only "$b" backlog; done | grep -oE
   '/[0-9]{4}-' | sort | tail -n 1`. Under each line what it became:

   ```markdown
   - The error hides under the keyboard on a phone.
     → ticket 0043
   - Why is the email kept after an error?
     → answer: so that you only retype the password
   ```
