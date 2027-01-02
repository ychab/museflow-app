import { createFileRoute } from "@tanstack/react-router";

import { PlaylistScreen } from "../features/playlist/PlaylistScreen.tsx";
import { isUuid } from "../lib/isUuid.ts";
import { NotFoundScreen } from "../ui/NotFoundScreen.tsx";

export const Route = createFileRoute("/_app/playlists/$playlistId")({
  component: function Playlist() {
    const { playlistId } = Route.useParams();

    // Anyone may type the address: only an identifier goes into the path of a call.
    return isUuid(playlistId) ? <PlaylistScreen key={playlistId} playlistId={playlistId} /> : <NotFoundScreen />;
  },
});
