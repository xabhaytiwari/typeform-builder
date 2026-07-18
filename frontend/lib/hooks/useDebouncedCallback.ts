"use client";

import { useCallback, useEffect, useRef } from "react";

// Returns a stable, debounced version of `fn`. The latest arguments win; the
// call fires `delay` ms after the last invocation. Any pending call is flushed
// on unmount so in-flight edits are not lost when navigating away.
export function useDebouncedCallback<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delay: number,
) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(fn);
  const pending = useRef<Args | null>(null);

  useEffect(() => {
    latest.current = fn;
  }, [fn]);

  const flush = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (pending.current) {
      latest.current(...pending.current);
      pending.current = null;
    }
  }, []);

  const debounced = useCallback(
    (...args: Args) => {
      pending.current = args;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        if (pending.current) {
          latest.current(...pending.current);
          pending.current = null;
        }
      }, delay);
    },
    [delay],
  );

  useEffect(() => flush, [flush]);

  return { debounced, flush };
}
