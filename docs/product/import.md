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

Discover does not follow the import yet: until it ends, it still shows the first steps.
