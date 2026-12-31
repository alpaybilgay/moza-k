import React, { useEffect, useState } from "react";

const statusText = {
  success: "Başarılı",
  empty: "Yeni yorum yok",
  failed: "Başarısız",
};
const errors = {
  run: "Apify çalıştırması",
  dataset: "Veri kümesi",
  validation: "Veri doğrulama",
  database: "D1 kaydı",
};

export default function ReviewSyncStatus() {
  const [feeds, setFeeds] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/review-sync", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setFeeds((await response.json()).feeds);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFeeds([]);
      });
    return () => controller.abort();
  }, []);
  if (!feeds) return null;
  if (!feeds.length)
    return (
      <p className="text-sm text-amber-300">Yorum aktarım durumu alınamadı.</p>
    );
  return (
    <div
      className="grid gap-3 sm:grid-cols-2"
      aria-label="Son yorum aktarımları"
    >
      {feeds.map((feed) => (
        <div
          key={feed.source}
          className="min-w-0 wrap-anywhere rounded-xl border border-stone-800 bg-stone-900/40 p-4 text-sm text-stone-300"
        >
          <strong className="text-[#dcb35c]">
            {feed.source === "google" ? "Google Maps" : "Tripadvisor"}
          </strong>
          <span className={feed.status === "failed" ? "text-red-300" : ""}>
            {" "}
            · {statusText[feed.status] || "Henüz aktarılmadı"}
          </span>
          {feed.finished && (
            <p className="mt-1 text-xs text-stone-400">
              {new Date(feed.finished).toLocaleString("tr-TR")} · {feed.fetched}{" "}
              yorum çekildi
              {feed.error_code && (
                <>
                  {" "}
                  · {errors[feed.error_code]} · {feed.run_id}
                </>
              )}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
