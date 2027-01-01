/**
 * Says whether the app may send the browser to an address it was given: over HTTPS, or to this machine, where the local
 * stack plays the music provider. Anything else, `javascript:` included, is not opened.
 */
export function isOpenable(address: string): boolean {
  if (!URL.canParse(address)) return false;

  const { protocol, hostname } = new URL(address);
  return protocol === "https:" || (protocol === "http:" && ["127.0.0.1", "localhost"].includes(hostname));
}
