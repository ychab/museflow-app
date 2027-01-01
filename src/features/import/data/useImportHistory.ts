import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { toFailure } from "../../../api/failure.ts";
import { trackStreamingHistoryImport } from "../../../api/generated/museflow.ts";
import { jobsQuery } from "../../../api/jobs.ts";
import { onSessionChange } from "../../../api/session.ts";
import type { Failure } from "../../../lib/failure.ts";
import { refusal } from "./refusal.ts";

/** Sends the file of the listening history. The answer only says that the import is queued, not that it is done. */
export function useImportHistory() {
  const [file, setFile] = useState<File | null>(null);
  /** Counts the choices and the new tries. */
  const [attempt, setAttempt] = useState(0);
  /** The share of the file that has left, from 0 to 1. */
  const [share, setShare] = useState(0);
  const sending = useRef<AbortController>(null);
  // A screen that is left gives up its sending.
  useEffect(() => () => sending.current?.abort(), []);
  const queryClient = useQueryClient();

  const { mutate, reset, isPending, isSuccess, error } = useMutation({
    mutationFn: (sent: File) => {
      sending.current = new AbortController();
      setShare(0);
      // A slice, which has no name: the name of the file stays on the device.
      const archive = sent.slice(0, sent.size, "application/zip");
      return trackStreamingHistoryImport({ archive }, { signal: sending.current.signal, onProgress: setShare });
    },
    // The job it queued is to be followed. Waited for: "Continue" then leads to a Discover that has it.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobsQuery.queryKey }),
  });

  // The file is the user's who chose it: another session must neither see it nor send it. A session refused while the
  // token is renewed gives up the sending too, before anything leaves.
  useEffect(
    () =>
      onSessionChange(() => {
        sending.current?.abort();
        reset();
        setFile(null);
      }),
    [reset],
  );

  const refused = file && refusal(file);
  const failure: Failure | null = refused
    ? { code: refused, waitSeconds: null, fields: [] }
    : error && toFailure(error);

  /** Sends the chosen file, unless it can be refused without sending it. */
  function send(chosen: File) {
    reset();
    setFile(chosen);
    setAttempt((former) => former + 1);
    if (refusal(chosen) === null) mutate(chosen);
  }

  return { file, attempt, send, share, isSending: isPending, isSent: isSuccess, failure };
}
