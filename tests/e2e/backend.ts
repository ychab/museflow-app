import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { promisify } from "node:util";

import { connectSpotify } from "./spotify.ts";
import { expect } from "./test.ts";

const MAILPIT_URL = "http://127.0.0.1:8035/api/v1";

export type Account = { email: string; password: string };

export const newAddress = () => `ada-${randomUUID()}@example.com`;

/**
 * Creates an account with the backend's own command, not by email: the API sends 5 emails an hour at most to one client,
 * whichever test asks for them.
 *
 * Its Spotify is connected, as for a user past the first screen, unless the test says not.
 */
export async function createAccount({ connected = true } = {}): Promise<Account> {
  const account = { email: newAddress(), password: "fictional-password" };
  const command = ["museflow", "users", "create", "--email", account.email, "--password", account.password];
  await promisify(execFile)("docker", ["exec", "museflow-e2e-app-1", ...command]);
  if (connected) await connectSpotify(account.email, account.password);
  return account;
}

/** Gives the link of the last email sent to an address, as the user would click it. Waits for the email. */
export async function lastEmailLink(address: string): Promise<string> {
  let link: string | undefined;

  await expect
    .poll(async () => {
      link = await findLink(address);
      return link;
    }, `an email with a link reaches ${address}`)
    .toBeDefined();

  return link ?? "";
}

async function findLink(address: string): Promise<string | undefined> {
  const found = await fetch(`${MAILPIT_URL}/search?${new URLSearchParams({ query: `to:"${address}"`, limit: "1" })}`);
  const { messages } = (await found.json()) as { messages: { ID: string }[] };
  const [last] = messages;
  if (!last) return undefined;

  const read = await fetch(`${MAILPIT_URL}/message/${last.ID}`);
  const { Text: text } = (await read.json()) as { Text: string };
  return /https?:\/\/\S+/.exec(text)?.[0];
}
