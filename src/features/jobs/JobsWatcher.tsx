import { useLocation } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";

import type { JobResponse } from "../../api/generated/museflow.schemas.ts";
import { useFollowJob } from "./data/useFollowJob.ts";
import { useRunningJobs } from "./data/useRunningJobs.ts";
import { useUnseenEntries } from "./data/useUnseenEntries.ts";

/** Where the end of each kind of job is told: the entry of what it makes, Discover for a playlist, which has none. */
const ENTRY_OF: Record<JobResponse["kind"], string> = {
  track_history_import: "/",
  taste_build: "/profile",
  playlist_discovery_create: "/",
  playlist_exploration_create: "/",
  playlist_history_create: "/",
};

/**
 * Follows the running jobs of every screen behind the login, and gives the entries where a job ended while the user was
 * elsewhere, until they are opened.
 */
export function JobsWatcher({ children }: { children: (newOn: string[]) => ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const { unseen, setUnseen } = useUnseenEntries();
  const running = useRunningJobs((ended) =>
    setUnseen((former) => [...former, ...ended.map(({ kind }) => ENTRY_OF[kind])]),
  );

  // Seen as soon as its entry is open.
  const isSeen = unseen.includes(pathname);
  useEffect(() => {
    if (isSeen) setUnseen((former) => former.filter((entry) => entry !== pathname));
  });

  return (
    <>
      {running.map(({ id }) => (
        <Follow key={id} id={id} />
      ))}
      {children(unseen.filter((entry) => entry !== pathname))}
    </>
  );
}

/** One for each running job: a hook cannot be called in a loop. */
function Follow({ id }: { id: string }) {
  useFollowJob(id);
  return null;
}
