import React, { useEffect, useState } from "react";
import { business } from "../../lib/business.mjs";
import { MapPin, ExternalLink } from "lucide-react";

const place = "Rhapsodos%20Mozaik%20%C3%87anakkale";

export default function LocationMap({ className }) {
  const [status, setStatus] = useState("idle");
  const [active, setActive] = useState(false);
  const ready = status === "ready";
  const loading = status === "loading";

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setStatus("error"), 15000);
    return () => clearTimeout(timer);
  }, [loading]);

  function openMap() {
    setActive(true);
    if (!ready) setStatus("loading");
  }

  const activate = (
    <button type="button" onClick={openMap}
      className={ready ? "absolute inset-0 grid place-items-center bg-[#121011]/45 cursor-pointer" : "cursor-pointer"}>
      <span className="inline-block rounded-full bg-[#bb9743] px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-stone-950 shadow-lg transition-colors hover:bg-[#dcb35c]">
        {status === "error" ? "Tekrar Dene" : "Haritada Keşfet"}
      </span>
    </button>
  );

  return (
    <div
      className={`relative isolate h-[380px] w-full overflow-hidden rounded-[28px] border border-[#bb9743]/25 bg-[#352e29] shadow-2xl sm:h-[450px] lg:h-[500px] ${className}`}
      onMouseLeave={() => { if (ready) setActive(false); }}
    >
      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-5 pb-12 text-center"
          style={{
            backgroundImage: "radial-gradient(ellipse at center, #352d27 15%, #352d27eb 42%, transparent 100%), repeating-linear-gradient(45deg, #bb97432b 0 1px, transparent 1px 22px), repeating-linear-gradient(-45deg, #bb97432b 0 1px, transparent 1px 22px)",
          }}>
          <div className="grid size-14 place-items-center rounded-full border border-[#bb9743]/50 bg-[#bb9743]/10 text-[#dcb35c]">
            <MapPin className="size-7" aria-hidden="true" />
          </div>
          <div>
            <p className="font-serif text-2xl font-bold text-[#F2EFE9] sm:text-3xl">Rhapsodos Mozaik</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-200">
              {business.streetAddress}<br />{business.locality}
            </p>
          </div>
          <div role="status" className="flex flex-col justify-center min-h-11 gap-2 text-sm text-[#dcb35c]">
            {loading ? "Harita yükleniyor…" : status === "error" ? "Harita yüklenemedi." : null}
            {!loading && activate}
          </div>
        </div>
      )}
      {(loading || ready) && (
        <iframe
          title="Rhapsodos Mozaik konumu"
          src={`https://maps.google.com/maps?q=${place}&t=&z=17&ie=UTF8&iwloc=&output=embed`}
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
          tabIndex={ready && active ? 0 : -1}
          className={`absolute inset-0 size-full border-0 bg-stone-200 motion-safe:transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"} ${ready && active ? "" : "pointer-events-none"}`}
        />
      )}
      {ready && !active && activate}
      <a href={business.maps} target="_blank" rel="noreferrer"
        className="absolute bottom-5 right-1/2 translate-x-1/2 sm:right-5 sm:translate-x-0 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#bb9743] bg-[#231f21]/90 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#dcb35c] shadow-md hover:text-[#F2EFE9]">
        Google Haritalarda Aç <ExternalLink className="size-4" aria-hidden="true" />
      </a>
    </div>
  );
}
