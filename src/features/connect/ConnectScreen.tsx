import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { InfoIcon, PlayIcon, PlaylistIcon } from "../../ui/icons.tsx";
import { PendingButton } from "../../ui/PendingButton.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useConnectSpotify } from "./data/useConnectSpotify.ts";

const REASONS = [
  { key: "playlists", Icon: PlaylistIcon },
  { key: "play", Icon: PlayIcon },
  { key: "premium", Icon: InfoIcon },
] as const;

type Props = {
  /** The code of the connection that did not go through, if the user just came back from one. */
  failed?: string | undefined;
  /** The one other thing to do here: leave. */
  logout: ReactNode;
};

/** Why Spotify is needed, and the way to its page of agreement. */
export function ConnectScreen({ failed, logout }: Props) {
  const { t } = useTranslation();
  const { connect, isPending, failure } = useConnectSpotify();

  // The failure the user came back with stays until they act again.
  const [hasTried, setHasTried] = useState(false);

  return (
    <Screen>
      <Heading title={t("connect.title")}>
        <p>{t("connect.intro")}</p>
      </Heading>
      {failed && !hasTried && (
        <ErrorBlock title={t("connect.failed")} failure={{ code: failed, waitSeconds: null, fields: [] }} />
      )}
      <ul className="flex flex-col gap-5">
        {REASONS.map(({ key, Icon }) => (
          <li key={key} className="flex gap-3.5 text-soft">
            <Icon />
            <div>
              <p className="font-semibold text-ink">{t(`connect.${key}.title`)}</p>
              <p>{t(`connect.${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-pretty text-soft">{t("connect.agreement")}</p>
      <div className="mt-auto flex flex-col gap-2 md:mt-0">
        {failure && <ErrorBlock failure={failure} />}
        <PendingButton
          kind="main"
          isPending={isPending}
          onClick={() => {
            setHasTried(true);
            connect();
          }}
        >
          {failed || failure ? t("error.retry") : t("connect.submit")}
        </PendingButton>
        {logout}
      </div>
    </Screen>
  );
}
