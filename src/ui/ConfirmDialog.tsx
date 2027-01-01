import { useEffect, useId, useRef } from "react";

import { buttonStyle } from "./buttonStyle.ts";

type Props = {
  title: string;
  /** What is lost, what is kept, and what getting it back costs. */
  text: string;
  /** The verbs of the two buttons. */
  keep: string;
  destroy: string;
  onKeep: () => void;
  onDestroy: () => void;
};

/** The question before something is destroyed (ADR 0015). Shown while it is mounted; Escape keeps. */
export function ConfirmDialog({ title, text, keep, destroy, onKeep, onDestroy }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const textId = useId();

  useEffect(() => dialog.current?.showModal(), []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-describedby={textId}
      onClose={onKeep}
      className="m-auto w-[calc(100%-3rem)] max-w-sm rounded-3xl border border-line bg-card p-5 text-ink backdrop:bg-black/60"
    >
      <div className="flex flex-col gap-3">
        <h2 id={titleId} className="text-xl font-extrabold text-balance">
          {title}
        </h2>
        <p id={textId} className="text-pretty text-soft">
          {text}
        </p>
        {/* First, so that it has the focus: a hasty Enter keeps. */}
        <button type="button" onClick={onKeep} className={buttonStyle("main")}>
          {keep}
        </button>
        <button type="button" onClick={onDestroy} className={buttonStyle("danger")}>
          {destroy}
        </button>
      </div>
    </dialog>
  );
}
