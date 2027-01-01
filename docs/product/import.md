---
title: "Import the listening history"
---

The first step of a new user: send the ZIP file of their listening history, as their music provider gave it. It opens from
Discover, from the four gestures that ask for the file, and from the empty screens of Rate and Profile.

- **A wrong file is refused at once** when neither its name nor its type is a ZIP's, or when it weighs over 100 MB:
  nothing is sent. The API refuses the rest once it is sent, as a ZIP that cannot be read or holds no history.
- **The sending shows how far it is.** The app must stay open until it ends, and leaving asks first. Then the app can be
  closed: the import goes on without it.
- **The name of the file stays on the device.** It is shown on the screen, and not even sent.

## While it runs

Nobody waits in front of an import. Discover shows it: a bar with its count when the API gives one, a bar with no end
otherwise, and the step in words. Never a time left.

- **Done:** how many tracks and listens were found, and the profile becomes the next step. The app finds the job for 30
  days, as long as it is among the 20 latest: after that, Discover says the history is imported, with no figure.
- **Nothing found:** a file with no track that counts says so, and another one can be chosen.
- **Failed:** why, and "Start again", which asks for the file again, or the date from which it can be.
- **Elsewhere in the app** when it ends: a dot marks Discover until it is opened, or the app is reloaded. The budget in sight is read again.
- **After a reload or on another device**, the import is found again.

How the app knows: [Following a job](../concepts/following-a-job.md).
