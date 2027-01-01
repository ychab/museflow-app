import { type ReactNode, useEffect, useRef } from "react";

type Props = {
  /** Shown as text, and nowhere else: neither logged, nor in the address, nor sent. */
  name: string;
  state: string;
  children?: ReactNode;
};

/**
 * The file that was chosen. It takes the focus when mounted, once for each choice or new try (its `key`): the button that
 * was pressed is gone.
 */
export function FileCard({ name, state, children }: Props) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => card.current?.focus(), []);

  return (
    <div
      ref={card}
      tabIndex={-1}
      className="flex flex-col justify-center gap-4 rounded-3xl border border-line bg-card p-5"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="font-semibold break-words">{name}</p>
        <p className="text-sm text-soft">{state}</p>
      </div>
      {children}
    </div>
  );
}
