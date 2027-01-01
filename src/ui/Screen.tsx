import type { ReactNode } from "react";

type Props = {
  back?: ReactNode;
  /** A page to read: wider on a desktop, and from the top, so that what unfolds does not move what is above. */
  isReading?: boolean;
  children: ReactNode;
};

/**
 * The column of a screen, alone or beside the menu: the width of a phone, centred in a larger room. There, its content is
 * centred in the height too: an action pinned at the bottom would put its error far from the fields (ADR 0015).
 */
export function Screen({ back, isReading, children }: Props) {
  return (
    <div
      className={`mx-auto flex w-full max-w-md flex-1 flex-col px-6 pt-4 pb-6 ${isReading ? "md:max-w-231 md:px-8" : ""}`}
    >
      {back && <nav className="back flex">{back}</nav>}
      <main className={`flex flex-1 flex-col gap-6 pt-4 ${isReading ? "" : "md:justify-center"}`}>{children}</main>
    </div>
  );
}
