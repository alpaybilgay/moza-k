import React, { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { tripadvisorLimit } from "../lib/reviewSources.mjs";

function Review({ review }) {
  const [expanded, setExpanded] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const repliesId = useId();
  const replies = review.replies?.filter((reply) => reply?.text?.trim()) ?? [];
  const long = review.comment.length > 300;
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-[#bda5da]/20 bg-gradient-to-br from-[#322838] to-[#211e22] p-5 sm:p-6 wrap-anywhere">
      <div className="flex items-center justify-between gap-3">
        <strong className="text-[#f3e6cc]">{review.author}</strong>
        <span
          role="img"
          aria-label={review.rating + " / 5"}
          className="flex gap-1"
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={
                "size-3 rounded-full border border-[#ccb2e9] " +
                (n <= review.rating ? "bg-[#ccb2e9]" : "")
              }
            />
          ))}
        </span>
      </div>
      <time
        dateTime={review.publishedAt}
        className="mt-1 text-sm text-stone-400"
      >
        {review.date}
      </time>
      <div lang={review.language || ""} className="mt-5">
        {review.title && (
          <h4 className="mb-2 font-serif text-lg font-bold text-[#dfc7f1]">
            {review.title}
          </h4>
        )}
        <p className="whitespace-pre-line text-sm leading-7 text-stone-200">
          {long && !expanded
            ? Array.from(review.comment).slice(0, 300).join("") + "…"
            : review.comment}
        </p>
      </div>
      {long && (
        <button
          type="button"
          aria-expanded={expanded}
          className="self-start py-2 text-sm text-[#dfc7f1] underline underline-offset-4"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Kısalt" : "Devamını oku"}
        </button>
      )}
      {replies.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={showReplies}
            aria-controls={repliesId}
            className="mt-2 min-h-11 self-start rounded-lg border border-[#cab0df]/30 px-3 py-2 text-sm text-[#dfc7f1] hover:bg-[#cab0df]/10 focus-visible:outline-[#dcb35c]"
            onClick={() => setShowReplies((open) => !open)}
          >
            {showReplies ? "Yanıtı gizle" : "İşletme yanıtını gör"}
          </button>
          <div id={repliesId} hidden={!showReplies}>
            {replies.map((reply) => (
              <blockquote
                key={reply.id}
                className="mt-4 border-l-2 border-[#bb9743]/50 pl-4 text-sm leading-6 text-stone-300"
              >
                <strong className="block text-[#dcb35c]">İşletme yanıtı</strong>
                <p lang={reply.language || ""} className="whitespace-pre-line">
                  {reply.text}
                </p>
              </blockquote>
            ))}
          </div>
        </>
      )}
      {review.sourceUrl && (
        <a
          href={review.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1 self-start pt-5 text-sm text-[#dcb35c] hover:underline"
        >
          Tripadvisor’da oku <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      )}
    </article>
  );
}

export default function TripadvisorReviews() {
  const [reviews, setReviews] = useState([]);
  const [index, setIndex] = useState(0);
  const [wide, setWide] = useState(false);
  const touch = useRef(null);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const resize = () => setWide(query.matches);
    resize();
    query.addEventListener("change", resize);
    const controller = new AbortController();
    fetch("/api/tripadvisor-reviews", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (Array.isArray(data?.reviews))
          setReviews(
            data.reviews
              .filter(
                (item) =>
                  item?.id &&
                  item.isMachineTranslated !== true &&
                  typeof item.comment === "string" &&
                  item.comment.trim(),
              )
              .slice(0, tripadvisorLimit),
          );
      })
      .catch(() => {
        /* Keep the optional feed hidden when unavailable. */
      });
    return () => {
      controller.abort();
      query.removeEventListener("change", resize);
    };
  }, []);
  if (!reviews.length) return null;
  const size = wide ? 2 : 1;
  const last = Math.max(0, reviews.length - size);
  const start = Math.min(index, last);
  const move = (delta) => setIndex(Math.max(0, Math.min(last, start + delta)));
  const nav =
    "grid size-11 place-items-center rounded-full border border-[#cab0df]/40 text-[#dfc7f1] hover:enabled:bg-[#cab0df]/10 disabled:opacity-30";
  return (
    <section
      role="region"
      aria-label="Tripadvisor yorum galerisi"
      aria-roledescription="karusel"
      tabIndex={0}
      className="mx-auto mb-16 max-w-4xl rounded-xl focus-visible:outline-[#cab0df]"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        switch (e.key) {
          case "ArrowLeft":
            move(-1);
            break;
          case "ArrowRight":
            move(1);
            break;
          case "Home":
            setIndex(0);
            break;
          case "End":
            setIndex(last);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <h3 className="mb-5 flex items-center gap-3 border-b border-[#bb9743]/20 pb-3 font-serif text-xl font-bold text-[#bb9743] sm:text-2xl">
        <svg
          viewBox="0 0 40 32"
          aria-hidden="true"
          className="size-9 text-[#cfb5eb]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
        >
          <path d="M3 10Q20 -3 37 10M3 10L1 7h38l-3 4M16 22l4 5 4-5" />
          {[11, 29].map((x) => (
            <g key={x}>
              <circle cx={x} cy="16" r="9" />
              <circle cx={x} cy="16" r="3.6" />
            </g>
          ))}
        </svg>
        Tripadvisor Yorumları
      </h3>
      <div
        className="grid touch-pan-y touch-pinch-zoom gap-5 md:grid-cols-2"
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
        onTouchEnd={(e) => {
          const first = touch.current;
          touch.current = null;
          if (!first || e.touches.length) return;
          const end = e.changedTouches[0],
            dx = end.clientX - first.clientX;
          if (
            Math.abs(dx) > 45 &&
            Math.abs(dx) > Math.abs(end.clientY - first.clientY)
          )
            move(dx < 0 ? 1 : -1);
        }}
      >
        {reviews.slice(start, start + size).map((review) => (
          <Review key={review.id} review={review} />
        ))}
      </div>
      {last > 0 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            className={nav}
            aria-label="Önceki Tripadvisor yorumu"
            disabled={!start}
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <span
            role="status"
            aria-live="polite"
            className="text-sm tabular-nums text-[#dfc7f1]"
          >
            {start + 1}
            {wide && "–" + (start + 2)} / {reviews.length}
          </span>
          <button
            type="button"
            className={nav}
            aria-label="Sonraki Tripadvisor yorumu"
            disabled={start === last}
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  );
}
