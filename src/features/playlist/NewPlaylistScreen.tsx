import { Link, useNavigate } from "@tanstack/react-router";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import type { DiscoveryFocus } from "../../api/generated/museflow.schemas.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { Form } from "../../ui/Form.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { FOCUSES, useCreatePlaylist } from "./data/useCreatePlaylist.ts";
import { usePlaylistJob } from "./data/usePlaylistJob.ts";
import { useSessionCount } from "./data/useSessionCount.ts";
import { NEEDS_PROFILE } from "./needsProfile.ts";

const MAX_TRACKS = 30;
// Signs, the same in every language: each button is named by its label.
const LESS = "−";
const MORE = "+";

type Asked = { wish: string; focus: DiscoveryFocus | null; count: number };

type Props = {
  /** When the used up budget starts again, or null while some is left. */
  renewsAt: string | null;
  /** The job of a playlist that failed, whose wishes are filled in again. */
  from: string | undefined;
};

export function NewPlaylistScreen({ renewsAt, from }: Props) {
  const { t } = useTranslation();
  const { job, isPending } = usePlaylistJob(from);
  const input = job?.input;
  const session = useSessionCount();

  return (
    <Screen back={<Link to="/">{t("discover.title")}</Link>}>
      <Heading title={t("playlist.new.title")} />
      {isPending ? (
        <output aria-label={t("loading")} className="block h-96 rounded-3xl bg-line" />
      ) : (
        // A job that cannot be read leaves an empty form: nothing to fill it with.
        <Fields
          key={session}
          renewsAt={renewsAt}
          asked={{
            wish: input?.prompt ?? "",
            focus: input?.focus ?? null,
            count: input?.playlist_limit ?? 10,
          }}
        />
      )}
    </Screen>
  );
}

function Fields({ renewsAt, asked }: { renewsAt: string | null; asked: Asked }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { create, isPending, failure } = useCreatePlaylist(renewsAt);
  const [wish, setWish] = useState(asked.wish);
  const [picked, setPicked] = useState(asked.focus);
  const [count, setCount] = useState(asked.count);
  const wishId = useId();
  const note = useId();
  const prompt = wish.trim();
  // Without a wish, the API widens the taste: shown as chosen, as it is what happens.
  const focus = picked ?? (prompt ? null : "expansion");

  function submit() {
    create(
      // The picked one: the direction only shown is left to the API.
      { prompt: prompt || null, focus: picked, playlist_limit: count },
      { onSuccess: ({ id }) => void navigate({ to: "/playlists/new/$jobId", params: { jobId: id } }) },
    );
  }

  return (
    <Form
      submitLabel={t("playlist.new.submit")}
      paid={{ renewsAt }}
      isPending={isPending}
      failure={failure}
      onSubmit={submit}
    >
      {() => (
        <>
          <div className="flex flex-col gap-2">
            <label htmlFor={wishId} className="font-semibold">
              {t("playlist.new.wish.label")} <span className="font-normal text-soft">{t("playlist.new.optional")}</span>
            </label>
            <textarea
              id={wishId}
              value={wish}
              onChange={(event) => setWish(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder={t("playlist.new.wish.placeholder")}
              className="resize-none rounded-3xl border border-edge bg-card px-5 py-3.5 placeholder:text-soft"
            />
          </div>

          <fieldset className="flex flex-col gap-2" aria-describedby={focus === null ? note : undefined}>
            <legend className="mb-2 font-semibold">{t("playlist.new.focus.label")}</legend>
            {FOCUSES.map((each) => (
              // Buttons and not radios: a second press takes the direction back.
              <button
                key={each}
                type="button"
                aria-pressed={focus === each}
                onClick={() => setPicked(picked === each ? null : each)}
                className="flex min-h-16 flex-col justify-center gap-0.5 rounded-3xl border border-edge px-5 py-2.5 text-left aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-ground"
              >
                <span className="font-semibold">{t(`playlist.new.focus.${each}.title`)}</span>
                <span className="text-sm">{t(`playlist.new.focus.${each}.text`)}</span>
              </button>
            ))}
            {focus === null && (
              <p id={note} className="text-sm text-soft">
                {t("playlist.new.focus.none")}
              </p>
            )}
          </fieldset>

          <TrackCount count={count} onChange={setCount} />

          {failure?.code === "provider_not_connected" && (
            <Link to="/connect" className={buttonStyle("ghost")}>
              {t("connect.title")}
            </Link>
          )}
          {NEEDS_PROFILE.has(failure?.code ?? "") && (
            <Link to="/profile/build" className={buttonStyle("ghost")}>
              {t("build.mine")}
            </Link>
          )}
        </>
      )}
    </Form>
  );
}

const STEPPER = "size-11 rounded-full border border-edge text-xl aria-disabled:opacity-40";

function TrackCount({ count, onChange }: { count: number; onChange: (count: number) => void }) {
  const { t } = useTranslation();

  return (
    <fieldset className="flex items-center justify-between gap-3">
      <legend className="sr-only">{t("playlist.new.count.label")}</legend>
      <span aria-hidden="true" className="font-semibold">
        {t("playlist.new.count.label")}
      </span>
      <div className="flex items-center gap-1.5">
        {/* Never disabled: at a bound, the button keeps the focus. */}
        <button
          type="button"
          aria-label={t("playlist.new.count.less")}
          aria-disabled={count <= 1}
          onClick={() => onChange(Math.max(count - 1, 1))}
          className={STEPPER}
        >
          {LESS}
        </button>
        <output className="w-11 text-center text-xl font-extrabold">{count}</output>
        <button
          type="button"
          aria-label={t("playlist.new.count.more")}
          aria-disabled={count >= MAX_TRACKS}
          onClick={() => onChange(Math.min(count + 1, MAX_TRACKS))}
          className={STEPPER}
        >
          {MORE}
        </button>
      </div>
    </fieldset>
  );
}
