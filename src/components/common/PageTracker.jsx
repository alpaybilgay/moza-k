"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Do not log visits to admin dashboard routes
    if (pathname && pathname.startsWith("/admin")) return;

    const trackedKey = `tracked_${pathname}`;
    const wasTracked = sessionStorage.getItem(trackedKey);
    if (wasTracked) return;

    const trackVisit = async () => {
      try {
        await fetch("/api/visits", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            path: pathname,
            referrer: document.referrer || ""
          })
        });
        sessionStorage.setItem(trackedKey, "true");
      } catch (err) {
        console.warn("Ziyaret kaydedilemedi:", err);
      }
    };

    trackVisit();
  }, [pathname]);

  return null;
}
