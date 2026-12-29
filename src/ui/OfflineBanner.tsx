import { useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";

function subscribe(onChange: () => void) {
  addEventListener("online", onChange);
  addEventListener("offline", onChange);
  return () => {
    removeEventListener("online", onChange);
    removeEventListener("offline", onChange);
  };
}

/** The device has no network (ADR 0015). An API out of reach with a network is the error block's to say. */
export function OfflineBanner() {
  const { t } = useTranslation();
  const isOnline = useSyncExternalStore(subscribe, () => navigator.onLine);

  return (
    // Always there: a screen reader only announces what appears inside a live region it already knows.
    <output className="sticky top-0 z-10 block">
      {!isOnline && <p className="bg-ink px-6 py-3 text-center font-semibold text-ground">{t("offline")}</p>}
    </output>
  );
}
