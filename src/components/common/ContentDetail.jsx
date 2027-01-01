import { ArrowLeft, ExternalLink } from "lucide-react";
import ExperienceCard from "../experience/ExperienceCard";
import Container from "./Container";
import { calendarDate, dateLabel, optimizedImage } from "../../lib/contentSeo.mjs";

function DetailLayout({ href, label, children }) {
  return (
    <section className="bg-[#231f21] text-[#F2EFE9] min-h-screen py-12 md:py-20">
      <Container className="max-w-5xl">
        <nav aria-label="Üst sayfa">
          <a href={href} className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#dcb35c] hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" />{label}
          </a>
        </nav>
        {children}
      </Container>
    </section>
  );
}

export function ExperienceDetail({ item }) {
  return (
    <DetailLayout href="/deneyim" label="Tüm deneyimler">
      <ExperienceCard exp={item} detail />
    </DetailLayout>
  );
}

export function PressDetail({ item }) {
  const published = calendarDate(item.sourceDate);
  return (
    <DetailLayout href="/basinda" label="Basın arşivi">
      <article className="grid gap-6 rounded-3xl border border-[#bb9743]/20 bg-[#1b191a]/60 p-5 md:p-8">
        <header>
          <p className="text-sm text-[#dcb35c]">{item.source} · <time dateTime={published}>{dateLabel(published)}</time></p>
          <h1 className="mt-3 font-serif text-3xl md:text-5xl font-bold wrap-anywhere">{item.title}</h1>
        </header>
        <img
          src={optimizedImage(item.image, 1100)}
          alt={item.title}
          className="aspect-video w-full rounded-xl bg-stone-900 object-contain"
          decoding="async"
        />
        <p className="whitespace-pre-line wrap-anywhere leading-relaxed text-stone-200">{item.originalDescription}</p>
        <a href={item.url} target="_blank" rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-3xl border border-[#a28446] px-5 py-2 font-semibold text-[#dcb35c] hover:text-[#F2EFE9]">
          {item.linkLabel?.trim() || "Orijinal Haberi Oku"}
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </article>
    </DetailLayout>
  );
}
