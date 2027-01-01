import { useEffect, useRef } from "react";

/**
 * For the title of the state of a build: the button that went on with a stopped one is gone with it, and the focus too,
 * which goes to the title of what replaces it, then of each state that follows.
 */
export function useFocusAfterStop(state: string | undefined) {
  const title = useRef<HTMLHeadingElement>(null);
  const former = useRef(state);
  const isFollowed = useRef(false);

  useEffect(() => {
    isFollowed.current ||= former.current === "stopped" && state !== "stopped";
    former.current = state;
    // Only a focus that is lost: never taken from where the user put it.
    if (isFollowed.current && document.activeElement === document.body) title.current?.focus();
  }, [state]);

  return title;
}
