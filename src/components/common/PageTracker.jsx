import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

const retryDelays = [1000, 3000];

export default function PageTracker() {
  const { pathname } = useLocation();
  const visits = useRef(new Map());

  useEffect(() => {
    if (/^\/(admin|api)(\/|$)/.test(pathname)) return;

    const key = `tracked_${pathname}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      // Tracking still works when storage is unavailable.
    }
    let visit = visits.current.get(pathname);
    if (!visit) {
      visit = { id: crypto.randomUUID(), attempts: 0, complete: false };
      visits.current.set(pathname, visit);
    }
    if (visit.complete) return;

    const controller = new AbortController();
    let retry;
    const track = async () => {
      if (visit.attempts > retryDelays.length) return;
      visit.attempts++;
      let retryable = true;
      try {
        const response = await fetch("/api/visits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: visit.id,
            path: pathname,
            referrer: document.referrer,
          }),
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(5000),
          ]),
        });
        if (response.ok && (await response.json()).success === true) {
          visit.complete = true;
          try {
            sessionStorage.setItem(key, "true");
          } catch {
            // Keep the in-memory success marker when storage is unavailable.
          }
          return;
        }
        retryable =
          response.ok || response.status >= 500 || response.status === 408;
      } catch {
        if (controller.signal.aborted) return;
      }
      const delay = retryDelays[visit.attempts - 1];
      if (retryable && delay !== undefined && !controller.signal.aborted)
        retry = setTimeout(track, delay);
      else if (!retryable) visit.attempts = retryDelays.length + 1;
    };
    // Wait one tick so an effect that is immediately cleaned up sends nothing.
    retry = setTimeout(track, 0);
    return () => {
      clearTimeout(retry);
      controller.abort();
    };
  }, [pathname]);

  return null;
}
