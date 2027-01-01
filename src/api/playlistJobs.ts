import type { PlaylistStep } from "../lib/playlistStep.ts";
import type { JobResponse, PlaylistDiscoveryCreateJobResponse } from "./generated/museflow.schemas.ts";

// Here, as Discover and the screen of a playlist being made show the same job.

export function isDiscovery(job: JobResponse): job is PlaylistDiscoveryCreateJobResponse {
  return job.kind === "playlist_discovery_create";
}

export function playlistStepOf({ status, progress }: PlaylistDiscoveryCreateJobResponse): PlaylistStep {
  if (status === "pending") return "waiting";
  if (progress?.step === "discovery_artists") return "artists";
  if (progress?.step === "discovery_search") return "search";
  if (progress?.step === "discovery_picks") return "picks";
  return progress?.step === "playlist_create" ? "create" : "unknown";
}
