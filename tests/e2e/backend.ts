import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { expect } from "./test.ts";

export const API_URL = "http://127.0.0.1:8010/api/v1";
const MAILPIT_URL = "http://127.0.0.1:8035/api/v1";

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

/** Tags the tracks of the fictional streaming history, once it is imported: from a file, without any LLM. */
export async function tagImportedTracks(): Promise<void> {
  await promisify(execFile)("./scripts/backend.sh", ["e2e-enrich"]);
}
