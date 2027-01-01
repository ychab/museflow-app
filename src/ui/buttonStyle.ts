const SHAPE = "flex min-h-13 w-full items-center justify-center rounded-full px-5 text-center disabled:opacity-60";

const KINDS = {
  /** The action that validates the screen: one per screen. */
  main: "bg-ink font-semibold text-ground",
  /** Any other action. */
  ghost: "border border-edge font-semibold",
  /** An action that destroys something, named by its verb (ADR 0015). */
  danger: "bg-alert font-semibold text-ground",
  /** An action in the shadow of the one above it. */
  text: "underline underline-offset-4",
};

/** The look of a button, for a `<button>` as for a link that reads as one. */
export function buttonStyle(kind: keyof typeof KINDS) {
  return `${SHAPE} ${KINDS[kind]}`;
}
