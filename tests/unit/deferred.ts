/** A promise the test resolves when it chooses, to hold an answer or a lock. */
export function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => (resolve = done));
  return { promise, resolve };
}
