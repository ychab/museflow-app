/** Where the build of a profile is. `unknown`: under way, at a step the app has no words for. */
export type BuildStep =
  | { name: "waiting" | "reflect" | "unknown" }
  /** The eras the AI has read, of those it reads. */
  | { name: "eras"; done: number; total: number };
