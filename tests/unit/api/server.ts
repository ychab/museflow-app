import { http } from "msw";
import { setupServer } from "msw/node";

import type { AnyFixture } from "./generated/index.fixtures.ts";

/**
 * The mocked API. A call that no fixture answers fails the test (tests/unit/setup.ts), but five: the account, whose
 * Spotify is connected, the budget of the AI, which nothing caps, and the jobs, none, as every screen behind the login
 * reads them; the taste profiles, none, as Discover and the profile do; the tracks of the history, none yet, as Discover, where a login leads, reads them. A test serves something
 * else when it needs to.
 */
export const server = setupServer(
  http.get(`${import.meta.env.VITE_API_URL}/api/v1/users/me`, () =>
    Response.json({ email: "ada@example.com", providers: [{ provider: "spotify" }] }),
  ),
  http.get(`${import.meta.env.VITE_API_URL}/api/v1/llm-budgets`, () => Response.json({ items: [] })),
  http.get(`${import.meta.env.VITE_API_URL}/api/v1/tracks`, () => Response.json({ items: [], next_cursor: null })),
  http.get(`${import.meta.env.VITE_API_URL}/api/v1/jobs`, () => Response.json({ items: [] })),
  http.get(`${import.meta.env.VITE_API_URL}/api/v1/taste-profiles`, () => Response.json({ items: [] })),
);

/** Answers the fixtures of this test. Build one with `defineFixture`: a body the schema refuses does not compile. */
export function serve(...fixtures: AnyFixture[]) {
  server.use(
    ...fixtures.map((fixture) =>
      http.all(`${import.meta.env.VITE_API_URL}${fixture.path}`, ({ request }) => {
        if (request.method !== fixture.method) return undefined;
        const reply: { status: number; headers?: Record<string, string>; body?: unknown } = fixture.reply({
          url: request.url,
        });
        return reply.body === undefined ? new Response(null, reply) : Response.json(reply.body, reply);
      }),
    ),
  );
}
