// Connects an account to the fake Spotify of the local stack, as the app and the browser would: for the e2e tests and
// `pnpm qa:data`. `node tests/e2e/spotify.ts <email> <password>`

const API = "http://127.0.0.1:8010/api/v1";
const REDIRECT_URI = "http://127.0.0.1:3000/spotify/callback";

async function read<Body>(response: Response): Promise<Body> {
  if (!response.ok) throw new Error(`${response.url} answered ${response.status}`);
  return (await response.json()) as Body;
}

export async function connectSpotify(email: string, password: string): Promise<void> {
  const body = new URLSearchParams({ username: email, password });
  const { access_token: token } = await read<{ access_token: string }>(
    await fetch(`${API}/users/login`, { method: "POST", body }),
  );
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const query = new URLSearchParams({ redirect_uri: REDIRECT_URI }).toString();

  const connect = await read<{ authorization_url: string }>(
    await fetch(`${API}/spotify/connect?${query}`, { method: "POST", headers }),
  );
  // The browser's part: the provider's page sends it back with the code.
  const page = await fetch(connect.authorization_url, { redirect: "manual" });
  const callback = new URL(page.headers.get("Location") ?? "").searchParams;

  await read(
    await fetch(`${API}/spotify/connect/complete?${query}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ code: callback.get("code"), state: callback.get("state") }),
    }),
  );
}

if (process.argv[1] === import.meta.filename) {
  const [email = "", password = ""] = process.argv.slice(2);
  await connectSpotify(email, password);
}
