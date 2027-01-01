import { useEffect, useRef } from "react";

/**
 * For the title of a state: the button that went on with a stopped build is gone with it, and the focus too, which goes
 * to what replaces it.
 */
export function useFocusAfterStop(isStopped: boolean) {
  const title = useRef<HTMLHeadingElement>(null);
  const wasStopped = useRef(isStopped);

  useEffect(() => {
    if (wasStopped.current && !isStopped && document.activeElement === document.body) title.current?.focus();
    wasStopped.current = isStopped;
  }, [isStopped]);

  return title;
}
