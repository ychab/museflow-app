import { QueryClient } from "@tanstack/react-query";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      // By default, a call made offline waits for the network without a word: the user must read why nothing happens.
      // A failure shows at once too, with "Try again", rather than after three silent tries.
      queries: { networkMode: "always", retry: false },
      // What a form sent is forgotten with its screen: it may be a password. Not at once: with 0, the
      // library would check a call still running in an endless loop.
      mutations: { networkMode: "always", gcTime: 1000 },
    },
  });
}
