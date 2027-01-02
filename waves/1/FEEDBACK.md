# Wave 1: feedback

- The texts of Profile and Rate still name Spotify: if the app becomes provider-agnostic, they will have to change anyway.
  → ticket 0064, a rule in `AGENTS.md`, and the texts of the wireframes not built yet
- Import: a user expects to drag and drop the file, with a way to remove it when it is the wrong one, besides "Choose another
  file".
  → ticket 0095: the file waits for a button, and a cross removes it before it is sent
- Import: it goes so fast that the progress cannot be seen.
  → answer: on one machine, the sending takes an instant; the bar is for a real connection
- Discover: once the first playlist is made, the three finished steps still show. Should it not show the playlists?
  → ticket 0056, finished during these tests: the playlists take the place of the steps, in the next part
- How does one switch between the light and the dark theme?
  → answer: the app follows the theme of the device
- Rate: it still asks for the history, although it is imported.
  → ticket 0057, not built yet
- `joan@example.com` can log in, and is asked to connect Spotify: is that expected?
  → answer: yes, this account is there to try the first connection of Spotify
- `grace@example.com`, budget used up: the button for a new playlist is no longer there.
  → answer: checked again by the owner, the button is there, disabled, as it should
- Once the minimum is built, the first steps have no use any more. Decision 0004 (how long Discover tells that an import or a build
  ended): option A, until Discover is left.
  → the answer goes in the decision, on the wave, once this part is merged; ticket 0071 then resumes
