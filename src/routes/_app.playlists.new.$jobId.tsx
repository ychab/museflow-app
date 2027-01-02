import { createFileRoute } from "@tanstack/react-router";

import { MakingScreen } from "../features/playlist/MakingScreen.tsx";
import { isUuid } from "../lib/isUuid.ts";
import { NotFoundScreen } from "../ui/NotFoundScreen.tsx";

export const Route = createFileRoute("/_app/playlists/new/$jobId")({
  component: function Making() {
    const { jobId } = Route.useParams();

    // Anyone may type the address: only an identifier goes into the path of a call.
    return isUuid(jobId) ? <MakingScreen key={jobId} jobId={jobId} /> : <NotFoundScreen />;
  },
});
