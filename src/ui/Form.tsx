import { type ComponentProps, type ReactNode, type SubmitEvent, useState } from "react";

import type { Failure } from "../lib/failure.ts";
import { ErrorBlock } from "./ErrorBlock.tsx";
import { PaidButton } from "./PaidButton.tsx";
import { PendingButton } from "./PendingButton.tsx";

type Props = {
  /** The fields. They get the names of those refused, by the browser or by the API. */
  children: (refused: string[]) => ReactNode;
  submitLabel: string;
  onSubmit: (values: FormData) => void;
  isPending: boolean;
  failure: Failure | null;
  /** Set for an action the AI is paid for (`PaidButton`). */
  paid?: Pick<ComponentProps<typeof PaidButton>, "renewsAt" | "isLarge">;
};

/**
 * A form that says its errors our way (ADR 0015): a refused field under it, a failed action above the button, and what was
 * typed is kept. The browser checks the fields (`required`, `type`), but its own messages are not in the app's language.
 */
export function Form({ children, submitLabel, onSubmit, isPending, failure, paid }: Props) {
  const [invalid, setInvalid] = useState<string[]>([]);
  const [shown, setShown] = useState<string[]>([]);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const inputs = [...form.querySelectorAll("input")];
    const wrong = inputs.filter((input) => !input.validity.valid);

    setShown(inputs.map(({ name }) => name));
    setInvalid(wrong.map(({ name }) => name));
    if (wrong[0]) wrong[0].focus();
    else onSubmit(new FormData(form));
  }

  // The API may refuse a value this form does not show, as the secret of a link: the block says it, or nothing would.
  const refused = [...invalid, ...(failure?.fields ?? []).filter((field) => shown.includes(field))];

  return (
    <form noValidate onSubmit={submit} className="flex flex-1 flex-col gap-6 md:flex-none">
      {children(refused)}
      <div className="mt-auto flex flex-col gap-4">
        {failure && refused.length === 0 && <ErrorBlock failure={failure} />}
        {paid ? (
          <PaidButton {...paid} type="submit" kind="main" isPending={isPending}>
            {submitLabel}
          </PaidButton>
        ) : (
          <PendingButton type="submit" kind="main" isPending={isPending}>
            {submitLabel}
          </PendingButton>
        )}
      </div>
    </form>
  );
}
