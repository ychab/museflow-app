import type { ReactNode } from "react";

type Props = {
  icon: ReactNode;
  /** What is missing or will be there, under the title of the screen. */
  title: string;
  text: string;
  /** The one action that brings it. */
  children: ReactNode;
};

/** A screen with nothing to show yet (ADR 0015), in the middle of the room under its title. */
export function EmptyState({ icon, title, text, children }: Props) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div className="flex size-18 items-center justify-center self-center rounded-full bg-line [&>svg]:size-8">
        {icon}
      </div>
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-extrabold text-balance">{title}</h2>
        <p className="text-pretty text-soft">{text}</p>
      </div>
      {children}
    </div>
  );
}
