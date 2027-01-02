import type { ReactNode } from "react";

type Props = {
  className: string;
  onChoose: (file: File) => void;
  children: ReactNode;
};

/** The browser's own choice of a file, drawn as a button: the input is there for the keyboard, out of sight. */
export function FileInput({ className, onChoose, children }: Props) {
  return (
    <label
      className={`relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${className}`}
    >
      {children}
      <input
        type="file"
        accept=".zip,application/zip"
        className="sr-only"
        onChange={({ target }) => {
          const file = target.files?.[0];
          // Emptied, so that choosing the same file again is a new choice.
          target.value = "";
          if (file) onChoose(file);
        }}
      />
    </label>
  );
}
