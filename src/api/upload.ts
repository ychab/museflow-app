/**
 * A POST that says how much of its body has left, as a file does. `fetch` does not tell, the older XMLHttpRequest does:
 * used for nothing else, and the answer is given as `fetch` would.
 */
export function postWithProgress(url: URL, init: RequestInit, onProgress: (share: number) => void): Promise<Response> {
  return new Promise((resolve, reject) => {
    // Given up during the renewal of the token, before anything left.
    init.signal?.throwIfAborted();

    const call = new XMLHttpRequest();
    call.open("POST", url);
    for (const [name, value] of new Headers(init.headers)) call.setRequestHeader(name, value);

    call.upload.addEventListener("progress", ({ lengthComputable, loaded, total }) => {
      if (lengthComputable) onProgress(loaded / total);
    });
    call.addEventListener("load", () => {
      // An empty body as none: a `Response` of status 204 refuses even an empty one.
      resolve(new Response(call.responseText || null, { status: call.status, headers: headersOf(call) }));
    });
    // As `fetch`, which throws a `TypeError` when no answer came.
    call.addEventListener("error", () => reject(new TypeError("No answer came")));
    call.addEventListener("abort", () => reject(new DOMException("The call was given up", "AbortError")));
    init.signal?.addEventListener("abort", () => call.abort(), { once: true });

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the two accept the same bodies, but for a stream
    call.send(init.body as XMLHttpRequestBodyInit);
  });
}

function headersOf(call: XMLHttpRequest): [string, string][] {
  return call
    .getAllResponseHeaders()
    .trim()
    .split("\r\n")
    .filter(Boolean)
    .map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon), line.slice(colon + 1).trim()];
    });
}
