import { type ReactNode, useContext, useEffect, useRef } from "react";

import { APP_NAME } from "../lib/appName.ts";
import { BudgetPillSlot } from "./budgetPill.ts";

type Props = {
  title: string;
  /** The screen of an entry: its title is at the start of the line, as the entries' screens are drawn. */
  isEntry?: boolean;
  /** Beside a picture: at the start of the line, and smaller on a phone, where the room is narrow. */
  isBeside?: boolean;
  children?: ReactNode;
};

/** The title of a screen, which is also the page's. A new screen starts here for a keyboard and a screen reader. */
export function Heading({ title, isEntry, isBeside, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const budgetPill = useContext(BudgetPillSlot);

  // The button that led here is gone, and the focus with it. Once per screen: a new language must not move it.
  useEffect(() => heading.current?.focus(), []);

  useEffect(() => {
    document.title = title === APP_NAME ? title : `${title} · ${APP_NAME}`;
    // A title that changes with its screen, as when a job ends: what had the focus may be gone with the former one.
    if (document.activeElement === document.body) heading.current?.focus();
  }, [title]);

  return (
    <header className={`flex flex-col gap-2.5 ${isEntry || isBeside ? "" : "text-center"}`}>
      {/* A screen with neither this nor a back link, as the one that did not load, goes without the pill: a risk accepted.
          The same row with or without the pill, which comes after the title: the title keeps the focus. */}
      <div className={isEntry ? "flex items-center justify-between gap-3" : ""}>
        <h1
          ref={heading}
          tabIndex={-1}
          className={`outline-none font-extrabold text-balance wrap-anywhere ${isBeside ? "text-2xl md:text-4xl" : "text-3xl"}`}
        >
          {title}
        </h1>
        {isEntry && budgetPill}
      </div>
      {children && <div className="flex flex-col gap-2.5 text-pretty text-soft">{children}</div>}
    </header>
  );
}
