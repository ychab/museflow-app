import type { ReactNode } from "react";

/** A drawing next to a word that already says it: assistive tools pass over it. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-6 shrink-0"
    >
      {children}
    </svg>
  );
}

export const DiscoverIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.5 8.5l-2 5-5 2 2-5z" />
  </Icon>
);

export const RateIcon = () => (
  <Icon>
    <path d="M4 19h16M7 19v-7M12 19V5M17 19v-10" />
  </Icon>
);

export const ProfileIcon = () => (
  <Icon>
    <path d="M3 12h2l2-6 3 12 3-9 2 5 2-2h4" />
  </Icon>
);

export const AccountIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </Icon>
);

export const ChevronIcon = () => (
  <Icon>
    <path d="M5 9l7 7 7-7" />
  </Icon>
);
