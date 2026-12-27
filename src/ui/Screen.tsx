import type { ReactNode } from "react";

/** The frame of a screen that stands alone: the width of a phone, centred on a larger one. */
export function Screen({ back, children }: { back?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pt-4 pb-6">
      {back && <nav className="back flex">{back}</nav>}
      <main className="flex flex-1 flex-col gap-6 pt-4">{children}</main>
    </div>
  );
}
