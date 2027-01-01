import { useCallback, useEffect, useState } from "react";

export function usePublicListing(kind, initialItems) {
  const [items, setItems] = useState(initialItems ?? []);
  const [loading, setLoading] = useState(initialItems === undefined);
  const [error, setError] = useState(false);
  const reload = useCallback(async (signal) => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/" + kind, { signal });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error("İçerik yüklenemedi.");
      if (!signal?.aborted) setItems(data[kind] || []);
    } catch {
      if (!signal?.aborted) setError(true);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [kind]);
  useEffect(() => {
    if (initialItems !== undefined) return;
    const pending = new AbortController();
    queueMicrotask(() => {
      if (!pending.signal.aborted) reload(pending.signal);
    });
    return () => pending.abort();
  }, [initialItems, reload]);
  return { items, loading, error, reload };
}
