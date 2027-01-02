import { skipToken, useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { playlistGet, trackCoverList } from "../../../api/generated/museflow.ts";
import type { PlaylistResponse } from "../../../api/generated/museflow.schemas.ts";

// What the API answers for a playlist that is not one of this user.
const UNKNOWN_PLAYLIST = "playlist_not_found";

// The most the API gives covers for in one call: past it, the tracks keep a plain square.
const MAX_COVERS = 100;

/**
 * A playlist and the covers of its tracks, read apart: the list never waits for them, and shows without them when they
 * do not come. `isMissing`: this user has no such playlist.
 */
export function usePlaylist(id: string) {
  const { data, error, refetch } = useQuery({
    queryKey: ["playlist", id],
    queryFn: ({ signal }) => playlistGet(id, { signal }),
  });
  const ids = data ? coverIds(data) : [];
  const provider = data?.provider;
  const covers = useQuery({
    queryKey: ["covers", provider, ids],
    queryFn: provider && ids.length ? ({ signal }) => trackCoverList({ provider, ids }, { signal }) : skipToken,
  });

  const urls = covers.data?.covers ?? {};
  const failure = !data && error ? toFailure(error) : null;

  return {
    playlist: data && {
      ...data,
      cover: urls[data.cover_provider_id ?? ""]?.large ?? null,
      tracks: data.tracks.map((track) => ({ ...track, cover: urls[idAt(data, track) ?? ""]?.small ?? null })),
    },
    isMissing: failure?.code === UNKNOWN_PLAYLIST,
    failure,
    retry: refetch,
  };
}

/** The ID of a track at the provider of the playlist, which is what its covers are asked with. */
function idAt({ provider }: PlaylistResponse, { provider_links }: PlaylistResponse["tracks"][number]) {
  return provider_links.find((link) => link.provider === provider)?.provider_id;
}

function coverIds(playlist: PlaylistResponse) {
  const ids = [playlist.cover_provider_id, ...playlist.tracks.map((track) => idAt(playlist, track))];
  return [...new Set(ids.filter((id) => typeof id === "string"))].slice(0, MAX_COVERS);
}
