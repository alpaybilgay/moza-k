import React from "react";
import { detailPath, hasDetail } from "../../lib/contentSeo.mjs";
import { CheckCircle, Clock, Users } from "lucide-react";
import Button from "../common/Button";
import ExperienceGallery from "./ExperienceGallery";
import { experienceImages } from "../../lib/experienceImages";
import { reservationPath, reservationWhatsApp } from "../../lib/reservation";

export default function ExperienceCard({ exp, reservation = false, detail = false, priority = false }) {
  const id = exp._id || exp.id;
  const [image, ...images] = experienceImages(exp, reservation);
  const Heading = detail ? "h1" : reservation ? "h3" : "h2";
  const FeaturesHeading = detail ? "h2" : reservation ? "h4" : "h3";
  const path = !detail && !reservation && hasDetail("experiences", exp)
    ? detailPath("experiences", exp) : null;
  return (
    <article className="grid w-full min-w-0 items-start gap-6 rounded-[24px] border border-[#bb9743]/15 bg-[#1b191a]/60 p-4 text-left shadow-2xl md:p-7 lg:grid-cols-[2fr_3fr] lg:gap-9">
      <div className="min-w-0">
        <ExperienceGallery priority={detail || priority} title={exp.title} image={image} images={images} />
      </div>
      <div className="flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere]">
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] tracking-[0.18em] text-[#bb9743] uppercase font-bold">
            {[...new Set([exp.subtitle, ...(exp.tags || [])].filter(Boolean))].join(" · ")}
          </span>
          <Heading className="font-serif text-2xl md:text-3xl text-[#F2EFE9] font-bold leading-snug">
            {path ? <a href={path} className="hover:text-[#dcb35c] hover:underline">{exp.title}</a> : exp.title}
          </Heading>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-2 py-2.5 border-y border-[#bb9743]/15 text-[11px] text-[#b5ac98]">
          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5 shrink-0 text-[#bb9743]" />Süre: {exp.duration}</span>
          <span className="inline-flex items-center gap-1.5"><Users className="size-3.5 shrink-0 text-[#bb9743]" />Kapasite: {exp.capacity}</span>
          <span>Fiyat: {exp.price || "Fiyat Sorunuz"}</span>
        </div>
        <p className="whitespace-pre-line text-[#c5bcad] text-sm md:text-base leading-relaxed font-light">{exp.description}</p>
        {exp.features?.length > 0 && (
          <div className="flex flex-col gap-2.5">
            <FeaturesHeading className="font-serif text-xs tracking-wider text-[#bb9743] uppercase font-bold">Deneyime Neler Dahil?</FeaturesHeading>
            {exp.features.map((feature, i) => (
              <div key={i} className="flex gap-2 text-sm text-[#b5ac98] leading-relaxed">
                <CheckCircle className="size-4 mt-1 shrink-0 text-[#bb9743]" />{feature}
              </div>
            ))}
          </div>
        )}
        <Button
          href={reservation ? reservationWhatsApp(exp.title) : reservationPath(id)}
          reloadDocument
          {...(reservation ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          variant="outline"
          className="self-start w-full sm:w-auto px-6 py-3.5 text-xs tracking-widest font-bold border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full btn-gold-glow uppercase font-sans"
        >
          {reservation ? "WhatsApp ile Rezervasyon" : "Rezervasyon Yap"}
        </Button>
      </div>
    </article>
  );
}
