/**
 * The security headers sent with the page (ADR 0006). The local preview server applies them, so every e2e test runs under
 * them. The static host, once chosen, gets its own file from this list, plus `Strict-Transport-Security`, which only
 * means something over HTTPS.
 */
export function securityHeaders(apiUrl: string): Record<string, string> {
  const policy = {
    // Closed by default: each kind of resource is opened below, one by one, when the app needs it.
    "default-src": "'none'",
    "script-src": "'self'",
    "style-src": "'self'",
    "font-src": "'self'",
    // The album covers, on the server of the images of Spotify and no other.
    "img-src": "'self' https://i.scdn.co",
    "connect-src": new URL(apiUrl).origin,
    "base-uri": "'none'",
    "form-action": "'none'",
    "frame-ancestors": "'none'",
    // The browser itself refuses a string where HTML or a script is expected.
    "require-trusted-types-for": "'script'",
  };

  return {
    "Content-Security-Policy": Object.entries(policy)
      .map(([directive, source]) => `${directive} ${source}`)
      .join("; "),
    // The pages of the email links hold a secret (ADR 0007): their address is told to nobody.
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Permissions-Policy": "camera=(), geolocation=(), microphone=()",
  };
}
