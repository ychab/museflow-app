import type { ReactNode } from "react";

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2.5 text-center">
      <h1 className="text-3xl font-extrabold text-balance">{title}</h1>
      {children && <div className="flex flex-col gap-2.5 text-pretty text-soft">{children}</div>}
    </header>
  );
}
