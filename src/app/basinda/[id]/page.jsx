import React from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Newspaper,
  Star,
} from "lucide-react";
import Container from "../../../components/common/Container";

export default function PressDetailPage({ item }) {
  const hasExternalSource = Boolean(item.url && item.url !== "#");

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] min-h-screen py-8 md:py-14 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] h-[520px] pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.11)_0%,transparent_70%)]" />
      <div className="absolute bottom-0 right-0 w-[480px] h-[480px] pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.07)_0%,transparent_70%)]" />

      <Container className="max-w-5xl relative z-10">
        <Link
          to="/basinda"
          className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-[#bb9743] hover:text-[#dcb35c] tracking-[0.2em] uppercase font-sans font-bold mb-8 group transition-colors"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Basında Rhapsodos&apos;a Dön
        </Link>

        <article className="relative overflow-hidden rounded-[28px] border border-[#bb9743]/18 bg-[#1b191a]/72 shadow-[0_24px_70px_rgba(0,0,0,0.42)]">
          <span className="absolute top-5 left-5 w-7 h-7 border-t border-l border-[#bb9743]/25 rounded-tl-xl z-20" />
          <span className="absolute top-5 right-5 w-7 h-7 border-t border-r border-[#bb9743]/25 rounded-tr-xl z-20" />

          <div className="p-6 sm:p-8 md:p-10 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] sm:text-xs uppercase tracking-[0.16em] mb-5">
              <span className="inline-flex items-center gap-2 font-bold text-[#dcb35c]">
                <Newspaper className="w-4 h-4" />
                {item.source}
              </span>
              <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
              <span className="inline-flex items-center gap-1.5 text-[#9f9789]">
                <Calendar className="w-3.5 h-3.5 text-[#bb9743]" />
                {item.date}
              </span>
              {item.featured && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bb9743]/25 bg-[#bb9743]/8 px-3 py-1.5 font-bold text-[#dcb35c]">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  Öne Çıkan
                </span>
              )}
            </div>

            <h1 className="max-w-4xl mx-auto font-serif text-3xl sm:text-4xl md:text-5xl text-[#bb9743] font-bold tracking-wide leading-tight">
              {item.title}
            </h1>
          </div>

          <div className="w-full max-h-[540px] bg-[#151314] border-y border-[#bb9743]/12 overflow-hidden">
            <img
              src={item.image}
              alt={item.title}
              className="w-full max-h-[540px] object-contain mx-auto"
              decoding="async"
            />
          </div>

          <div className="p-6 sm:p-8 md:p-10">
            <div className="max-w-3xl mx-auto">
              <p className="text-[#d2cabd] text-base md:text-lg leading-relaxed font-light whitespace-pre-line text-left border-l-2 border-[#bb9743]/65 pl-5 md:pl-7">
                {item.excerpt}
              </p>

              {hasExternalSource && (
                <div className="mt-8 flex justify-center">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 text-xs font-bold tracking-[0.18em] uppercase py-3.5 px-7 rounded-full transition-all duration-300 shadow-[0_8px_24px_rgba(187,151,67,0.2)]"
                  >
                    Haberin Kaynağını Aç
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </article>
      </Container>
    </div>
  );
}
