import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { toFailure } from "../../../api/failure.ts";
import { trackStreamingHistoryImport } from "../../../api/generated/museflow.ts";

/** Sends the file of the listening history. The answer only says that the import is queued, not that it is done. */
export function useImportHistory() {
  /** The share of the file that has left, from 0 to 1. */
  const [share, setShare] = useState(0);
  const sending = useRef<AbortController>(null);
  // A screen that is left gives up its sending.
  useEffect(() => () => sending.current?.abort(), []);

  const { mutate, reset, isPending, isSuccess, error } = useMutation({
    mutationFn: (file: File) => {
      sending.current = new AbortController();
      setShare(0);
      // A slice, which has no name: the name of the file stays on the device.
      const archive = file.slice(0, file.size, "application/zip");
      return trackStreamingHistoryImport({ archive }, { signal: sending.current.signal, onProgress: setShare });
    },
  });

  return {
    send: mutate,
    forget: reset,
    share,
    isSending: isPending,
    isSent: isSuccess,
    failure: error && toFailure(error),
  };
}
