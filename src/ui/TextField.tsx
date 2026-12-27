import { type ComponentProps, useId } from "react";

type Props = Omit<ComponentProps<"input">, "id" | "className"> & {
  name: string;
  label: string;
  hint?: string;
  /** What to fix, shown when the field is refused. */
  error: string;
  /** The names of the refused fields, as `Form` gives them. */
  refused: string[];
};

export function TextField({ label, hint, error, refused, ...input }: Props) {
  const id = useId();
  const isRefused = refused.includes(input.name);
  const note = isRefused ? error : hint;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        {...input}
        id={id}
        aria-invalid={isRefused}
        aria-describedby={note && `${id}-note`}
        className="h-13 rounded-full border border-edge bg-card px-5 placeholder:text-soft aria-invalid:border-alert"
      />
      {note && (
        <p
          id={`${id}-note`}
          role={isRefused ? "alert" : undefined}
          className={isRefused ? "font-semibold text-alert" : "text-sm text-soft"}
        >
          {note}
        </p>
      )}
    </div>
  );
}
