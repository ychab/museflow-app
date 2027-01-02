import { type ReactNode, useContext } from "react";

import { BudgetPillSlot } from "./budgetPill.ts";

type Props = {
  back: ReactNode;
  /** The main genre of what is shown, which colours the band. One without a colour of its own gives a neutral band. */
  genre: string | null;
  band: ReactNode;
  children: ReactNode;
};

const COLUMN = "mx-auto w-full max-w-md px-6 md:max-w-231 md:px-8";

/** A screen below an entry that opens on a band of colour, under its back link. */
export function BandScreen({ back, genre, band, children }: Props) {
  const budgetPill = useContext(BudgetPillSlot);

  return (
    <div className="flex w-full flex-1 flex-col">
      <header data-genre={genre} className="band band-top">
        <div className={`${COLUMN} flex items-center justify-between gap-3 pt-4`}>
          <nav className="back flex">{back}</nav>
          {budgetPill}
        </div>
      </header>
      <main className="flex flex-1 flex-col">
        <div data-genre={genre} className="band band-bottom">
          <div className={`${COLUMN} pt-3 pb-6`}>{band}</div>
        </div>
        <div className={`${COLUMN} flex flex-1 flex-col gap-4 pt-3 pb-6`}>{children}</div>
      </main>
    </div>
  );
}
