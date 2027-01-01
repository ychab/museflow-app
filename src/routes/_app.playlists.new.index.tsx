import { createFileRoute } from "@tanstack/react-router";

import { Renewal } from "../features/budget/Renewal.tsx";
import { NewPlaylistScreen } from "../features/playlist/NewPlaylistScreen.tsx";
import { isUuid } from "../lib/isUuid.ts";

type NewPlaylistSearch = {
  /** The job of a playlist that failed, to ask again for the same. */
  from?: string | undefined;
};

export const Route = createFileRoute("/_app/playlists/new/")({
  validateSearch: ({ from }: Record<string, unknown>): NewPlaylistSearch => ({
    from: isUuid(from) ? from : undefined,
  }),
  component: function NewPlaylist() {
    const { from } = Route.useSearch();

    return <Renewal>{(renewsAt) => <NewPlaylistScreen key={from} renewsAt={renewsAt} from={from} />}</Renewal>;
  },
});
