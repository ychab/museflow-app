import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { RetryDate } from "../../ui/RetryDate.tsx";
import { NEEDS_PROFILE } from "./needsProfile.ts";

type Props = {
  jobId: string;
  /** `retry_at`: from when asking again may work, when the API knows. */
  error: { code: string; retry_at: string | null } | null;
  /** Says what did not work, when the screen alone does not. */
  isTitled?: boolean;
};

/** Why a playlist was not made, and the way to ask again, with what was asked still filled in. */
export function FailedPlaylist({ jobId, error, isTitled }: Props) {
  const { t } = useTranslation();
  const code = error?.code ?? null;
  const retryAt = error?.retry_at;
  // The date passed while the screen stays open is not seen: the button comes on the next visit.
  const [openedAt] = useState(() => Date.now());

  function action() {
    if (NEEDS_PROFILE.has(code ?? "")) {
      return (
        <Link to="/profile/build" className={buttonStyle("main")}>
          {t("build.mine")}
        </Link>
      );
    }
    if (code === "provider_not_connected") {
      return (
        <Link to="/connect" className={buttonStyle("main")}>
          {t("connect.title")}
        </Link>
      );
    }
    if (retryAt && Date.parse(retryAt) > openedAt) return <RetryDate date={retryAt} text="playlist.failed.retryAt" />;
    return (
      <Link to="/playlists/new" search={{ from: jobId }} className={buttonStyle("main")}>
        {t("playlist.failed.startAgain")}
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-3 md:w-full md:max-w-md md:self-center">
      <ErrorBlock
        title={isTitled ? t("playlist.failed.title") : undefined}
        failure={{ code, waitSeconds: null, fields: [] }}
      />
      {action()}
    </div>
  );
}
