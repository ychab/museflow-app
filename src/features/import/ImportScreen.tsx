import { Link, useBlocker } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import type { Failure } from "../../lib/failure.ts";
import { formatMegabytes, formatShare } from "../../lib/format.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ConfirmDialog } from "../../ui/ConfirmDialog.tsx";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useImportHistory } from "./data/useImportHistory.ts";
import { FileCard } from "./FileCard.tsx";
import { FileInput } from "./FileInput.tsx";
import { refusal } from "./refusal.ts";

// What is wrong with the file itself: another one is the only way on.
const TITLES_OF_A_WRONG_FILE = {
  archive_invalid: "import.failed.notHistory",
  archive_empty: "import.failed.notHistory",
  history_files_not_found: "import.failed.notHistory",
  archive_too_large: "import.failed.tooLarge",
} as const;

function isWrongFile(code: string | null): code is keyof typeof TITLES_OF_A_WRONG_FILE {
  return code !== null && Object.hasOwn(TITLES_OF_A_WRONG_FILE, code);
}

/** The file of the listening history, chosen then sent, with its progress. */
export function ImportScreen() {
  const { t } = useTranslation();
  const language = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const { send, forget, share, isSending, isSent, failure: sendingFailure } = useImportHistory();

  const refused = file && refusal(file);
  const failure: Failure | null = refused ? { code: refused, waitSeconds: null, fields: [] } : sendingFailure;

  function choose(chosen: File) {
    forget();
    setFile(chosen);
    if (refusal(chosen) === null) send(chosen);
  }

  const size = file ? formatMegabytes(file.size, language) : "";
  const state = isSent
    ? t("import.sent", { size })
    : isSending
      ? t("import.sending", { size, share: formatShare(share, language) })
      : size;

  return (
    <Screen back={<Link to="/">{t("discover.title")}</Link>}>
      <div className="my-auto flex flex-col gap-6 md:my-0">
        <Heading title={t("import.title")} />

        {file === null ? (
          <FileInput
            onChoose={choose}
            className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-edge bg-card p-5 text-center"
          >
            <span className="text-lg font-semibold">{t("import.choose")}</span>
            <span className="text-sm text-soft">{t("import.chooseHint")}</span>
          </FileInput>
        ) : (
          <FileCard name={file.name} state={state}>
            {(isSending || isSent) && (
              <>
                <progress
                  aria-label={t("import.progress")}
                  value={isSent ? 1 : share}
                  max={1}
                  className="h-1.5 w-full appearance-none overflow-hidden rounded-full bg-line [&::-moz-progress-bar]:bg-ink [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-ink"
                />
                <p className="text-pretty text-soft">{t(isSent ? "import.canClose" : "import.keepOpen")}</p>
              </>
            )}
          </FileCard>
        )}

        <Announcement isSending={isSending} isSent={isSent} share={share} />

        <div className="flex flex-col gap-1.5">
          <h2 className="font-semibold">{t("import.keeps.title")}</h2>
          <p className="text-pretty text-soft">{t("import.keeps.text")}</p>
          <Link to="/privacy" className="flex min-h-11 items-center font-semibold underline underline-offset-4">
            {t("import.keeps.privacy")}
          </Link>
        </div>
      </div>

      {failure && (
        <div className="flex flex-col gap-3">
          <ErrorBlock
            failure={failure}
            title={t(
              isWrongFile(failure.code)
                ? TITLES_OF_A_WRONG_FILE[failure.code]
                : failure.code === "job_already_active"
                  ? "import.failed.running"
                  : "import.failed.other",
            )}
          />
          {file && !isWrongFile(failure.code) && (
            <button type="button" onClick={() => send(file)} className={buttonStyle("main")}>
              {t("error.retry")}
            </button>
          )}
          <FileInput onChoose={choose} className={buttonStyle(isWrongFile(failure.code) ? "main" : "ghost")}>
            {t("import.chooseOther")}
          </FileInput>
        </div>
      )}
      {isSent && (
        <Link to="/" className={buttonStyle("main")}>
          {t("import.continue")}
        </Link>
      )}

      <AskBeforeLeaving isSending={isSending} />
    </Screen>
  );
}

/** What a screen reader hears of the progress: a sentence at each quarter, not one at each step of the bar. */
function Announcement({ isSending, isSent, share }: { isSending: boolean; isSent: boolean; share: number }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const quarter = Math.floor(share * 4) / 4;

  return (
    // Always there: a screen reader only announces what changes inside it.
    <output className="sr-only">
      {isSent
        ? t("import.canClose")
        : isSending &&
          (quarter === 0 ? t("import.keepOpen") : t("import.announce", { share: formatShare(quarter, language) }))}
    </output>
  );
}

/** Leaving would lose what is being sent: asked first, in the app as when the page is closed or reloaded. */
function AskBeforeLeaving({ isSending }: { isSending: boolean }) {
  const { t } = useTranslation();
  const { status, proceed, reset } = useBlocker({
    // A session that ended leads to the login whatever happens: there is nothing to keep.
    shouldBlockFn: ({ next }) => isSending && next.pathname !== "/login",
    enableBeforeUnload: () => isSending,
    withResolver: true,
  });

  // The sending ended during the question: the user stays, and reads how it went.
  useEffect(() => {
    if (!isSending) reset?.();
  }, [isSending, reset]);

  return (
    status === "blocked" && (
      <ConfirmDialog
        title={t("import.leave.title")}
        text={t("import.leave.text")}
        keep={t("import.leave.keep")}
        destroy={t("import.leave.stop")}
        onKeep={reset}
        onDestroy={proceed}
      />
    )
  );
}
