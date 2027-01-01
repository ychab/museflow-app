import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { APP_NAME } from "../lib/appName.ts";
import { BudgetPillSlot } from "./budgetPill.ts";
import { AccountIcon, DiscoverIcon, ProfileIcon, RateIcon } from "./icons.tsx";

// The entries of ADR 0015, in its order. Stats comes with its screen. `below`: the addresses under an entry that do not
// start with the entry's, each with those that start with it.
const ENTRIES = [
  { to: "/", label: "discover.title", Icon: DiscoverIcon, below: ["/import", "/playlists"] },
  { to: "/rate", label: "rate.title", Icon: RateIcon, below: [] },
  { to: "/profile", label: "profile.title", Icon: ProfileIcon, below: [] },
  { to: "/account", label: "account.title", Icon: AccountIcon, below: ["/budget", "/privacy"] },
] as const;

const ENTRY = [
  "relative flex min-h-16 flex-col items-center justify-center gap-1 text-xs text-soft",
  // The bar touches the edges of a phone: the outline of the focus goes inside, not to be cut off.
  "-outline-offset-4 md:outline-offset-2",
  "aria-[current=page]:font-semibold aria-[current=page]:text-ink",
  "md:min-h-11 md:flex-row md:justify-start md:rounded-full md:px-4 md:text-base md:font-semibold",
  "md:aria-[current=page]:bg-ink md:aria-[current=page]:text-ground",
].join(" ");

type Props = {
  /** The budget in sight (ADR 0015): the pill of a phone's screen, and the card of a desktop's column. */
  budgetPill: ReactNode;
  budgetCard: ReactNode;
  /** The addresses of the entries with something new to see (ADR 0015). */
  newOn: string[];
  children: ReactNode;
};

/** The screens behind the login, and their entries: a bar at the bottom on a phone, a column on the left on a desktop. */
export function AppFrame({ budgetPill, budgetCard, newOn, children }: Props) {
  const { t } = useTranslation();
  const pathname = useLocation({ select: (location) => location.pathname });

  return (
    // The menu comes first for a keyboard and a screen reader, as on a desktop: a phone shows it at the bottom.
    <div className="flex flex-1 flex-col-reverse md:flex-row">
      <nav
        aria-label={t("nav")}
        // The insets keep the entries clear of the home indicator and the notch of a phone.
        className="entries sticky bottom-0 border-t border-line bg-ground pb-[env(safe-area-inset-bottom)] md:static md:w-[calc(15rem+env(safe-area-inset-left))] md:shrink-0 md:border-t-0 md:border-r md:pb-0 md:pl-[env(safe-area-inset-left)]"
      >
        <div className="md:sticky md:top-0 md:px-3.5 md:py-6">
          <p className="hidden px-3 pb-5 text-2xl font-extrabold md:block">{APP_NAME}</p>
          <ul className="grid grid-cols-4 md:flex md:flex-col md:gap-1">
            {ENTRIES.map(({ to, label, Icon, below }) => (
              <li key={to}>
                {/* Current on the addresses that start with its own too, but Discover's starts every one. */}
                <Link
                  to={to}
                  activeOptions={{ exact: to === "/" }}
                  aria-current={below.some((address) => `${pathname}/`.startsWith(`${address}/`)) ? "page" : undefined}
                  className={ENTRY}
                >
                  <span className="md:hidden">
                    <Icon />
                  </span>
                  {t(label)}
                  {newOn.includes(to) && (
                    <>
                      {/* A mark and not a colour alone: it is there or not. */}
                      <span
                        aria-hidden="true"
                        className="absolute top-2 left-1/2 ml-2.5 size-2.5 rounded-full bg-alert md:static md:ml-auto md:in-aria-[current=page]:bg-ground"
                      />
                      <span className="sr-only">{`, ${t("jobs.new")}`}</span>
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          {budgetCard}
          {/* Says the mark when it comes: always there, as a screen reader only announces what changes inside it. */}
          <output className="sr-only">
            {ENTRIES.filter(({ to }) => newOn.includes(to))
              .map(({ label }) => `${t(label)}, ${t("jobs.new")}`)
              .join(". ")}
          </output>
        </div>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <BudgetPillSlot value={budgetPill}>{children}</BudgetPillSlot>
      </div>
    </div>
  );
}
