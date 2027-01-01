import type { ReactNode } from "react";

/**
 * The column of a screen, alone or beside the menu: the width of a phone, centred in a larger room. There, its content is
 * centred in the height too: an action pinned at the bottom would put its error far from the fields (ADR 0015).
 */
export function Screen({ back, children }: { back?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pt-4 pb-6">
      {back && <nav className="back flex">{back}</nav>}
      <main className="flex flex-1 flex-col gap-6 pt-4 md:justify-center">{children}</main>
    </div>
  );
}
