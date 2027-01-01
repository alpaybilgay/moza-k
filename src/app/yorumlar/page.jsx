import React, { useState, useEffect, useRef } from "react";
import { 
  Star, 
  MessageSquare, 
  ShieldCheck, 
  Award, 
  ChevronLeft, 
  ChevronRight, 
  PenTool,
  BookOpen,
  Maximize2,
  X,
  CornerDownRight,
  Loader2,
  AlertTriangle
} from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";
import TripadvisorReviews from "../../components/TripadvisorReviews";
import { tripadvisorEnabled } from "../../lib/reviewSources.mjs";

// ─── ReviewCard ───────────────────────────────────────────────────────────────
const ReviewCard = React.memo(({ item, onAddReply }) => {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyAuthor, setReplyAuthor] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSend = () => {
    if (!replyText.trim()) return;
    onAddReply(item._id || item.id, replyAuthor.trim() || "Sanatsever", replyText.trim());
    setReplyText("");
    setReplyAuthor("");
    setIsReplying(false);
  };

  const itemReplies = item.replies || [];
  const commentText = item.comment || "";
  const shouldTruncate = commentText.length > 220;

  return (
    <div className="bg-[#1b191a]/80 border border-[#bb9743]/10 hover:border-[#bb9743]/25 p-5 md:p-7 shadow-xl rounded-2xl transition-colors duration-300 hover:bg-[#1b191a]/95 relative overflow-hidden text-left font-sans">
      <div className="flex items-center justify-between border-b border-[#121011]/60 pb-2.5 mb-3 relative z-10">
        <div className="flex flex-wrap items-center gap-2.5">
          {item.location === "Tripadvisor" && item.rating ? (
            <span className="flex gap-1 text-emerald-300" aria-label={`${item.rating} / 5 puan`}>
              {Array.from({ length: 5 }, (_, index) => (
                <span key={index} aria-hidden="true" className={`size-3 rounded-full border border-current ${index < item.rating ? "bg-current" : ""}`} />
              ))}
            </span>
          ) : item.rating ? (
          <div className="bg-[#bb9743]/8 border border-[#bb9743]/20 px-3 py-1 rounded-full flex items-center gap-1">
            {[...Array(Math.max(0, Math.min(5, Math.round(item.rating || 5))))].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-[#bb9743] text-[#bb9743]" />
            ))}
          </div>
          ) : null}
          {item.location === "Google" && (
            <span className="text-[#bb9743] bg-[#bb9743]/10 border border-[#bb9743]/20 px-2.5 py-1 rounded-full text-[9px] uppercase font-sans tracking-wider font-extrabold flex items-center gap-1.5 shadow-[0_2px_8px_rgba(187,151,67,0.05)] select-none">
              <svg className="w-2.5 h-2.5 fill-[#bb9743]" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.746-.08-1.32-.176-1.886H12.24z"/>
              </svg>
              Google
            </span>
          )}
        </div>
        <span className="text-[11px] text-[#b5ac98] font-sans tracking-widest uppercase font-bold text-right">
          {item.date}
        </span>
      </div>

      {item.title && <h4 className="font-serif text-lg font-bold mb-2">{item.title}</h4>}
      <p lang={item.language || undefined} className="font-sans text-stone-100 text-[15px] sm:text-base leading-relaxed mb-3.5 font-normal pl-2 relative z-10 whitespace-pre-line">
        &quot;{shouldTruncate && !isExpanded ? `${commentText.substring(0, 220)}...` : commentText}&quot;
        {shouldTruncate && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[#bb9743] hover:text-[#dcb35c] text-xs font-bold font-sans ml-2 uppercase tracking-wider cursor-pointer inline-block"
          >
            {isExpanded ? "Daha Az Göster" : "Daha Fazla Oku"}
          </button>
        )}
      </p>

      {/* Review Footer Section */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-t border-[#121011]/40 pt-3 relative z-10">
        <div className="flex items-center gap-3">
          {item.avatar ? (
            <img loading="lazy" src={item.avatar} alt={item.author} className="w-9 h-9 rounded-full border border-[#bb9743]/20 object-cover shrink-0" />
          ) : (
            item.location === "Google" && (
              <div className="w-9 h-9 rounded-full border border-[#bb9743]/20 bg-[#bb9743]/10 flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5 fill-[#bb9743]" viewBox="0 0 24 24">
                  <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.746-.08-1.32-.176-1.886H12.24z"/>
                </svg>
              </div>
            )
          )}
          <div className="flex flex-col">
            <span className="font-serif text-sm text-[#bb9743] font-bold uppercase tracking-wider">
              {/^https:\/\//i.test(item.authorUrl || "") ? (
                <a href={item.authorUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{item.author}</a>
              ) : item.author}
            </span>
            <span className="text-xs text-stone-400 font-normal font-sans mt-0.5">
              {[item.role, item.location].filter(Boolean).join(" — ")}
            </span>
          </div>
        </div>

        {/* Reply Button */}
        {onAddReply && <button
          onClick={() => setIsReplying(!isReplying)}
          className="text-xs font-sans font-bold tracking-wider text-[#bb9743]/85 hover:text-[#dcb35c] uppercase flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Yanıtla ({itemReplies.length})
        </button>}
        {item.sourceUrl && (
          <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#dcb35c] underline underline-offset-4">
            {item.location === "Google" ? "Google’da oku" : "Tripadvisor’da oku"}
          </a>
        )}
      </div>

      {/* Threaded replies list */}
      {itemReplies.length > 0 && (
        <div className="flex flex-col gap-4 border-l-2 border-[#bb9743]/20 pl-5 ml-2 mt-4.5">
          {itemReplies.map((reply) => {
            const isArtist = reply.source === "owner" || reply.source === "admin" || reply.author.includes("Sanatçı") || reply.author.includes("Emine Özkaya");
            return (
              <div key={reply.id || reply._id} className={`text-left p-4 rounded-xl border border-stone-850/40 relative ${isArtist ? "bg-[#2b2627]" : "bg-[#121011]/45"}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-serif text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isArtist ? "text-[#dcb35c]" : "text-stone-300"}`}>
                    <CornerDownRight className="w-3 h-3 text-[#bb9743]/70 shrink-0" />
                    {reply.author}
                  </span>
                  <span className="text-[9px] text-[#b5ac98] uppercase tracking-widest font-sans font-bold">
                    {reply.date}
                  </span>
                </div>
                <p lang={reply.language || undefined} className="font-sans text-xs sm:text-sm text-[#ded5be] leading-relaxed font-normal">
                  {reply.text}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Inline Reply Form */}
      {isReplying && (
        <div className="mt-4.5 bg-[#121011]/60 p-5 rounded-2xl border border-[#bb9743]/15 flex flex-col gap-3 text-left">
          <h4 className="font-serif text-xs sm:text-sm text-stone-150 font-bold uppercase tracking-wider">
            Yanıt Yazın
          </h4>
          <div className="flex flex-col sm:flex-row gap-3">
            <input 
              type="text" 
              placeholder="İsminiz (örn. Ziyaretçi)"
              value={replyAuthor}
              onChange={(e) => setReplyAuthor(e.target.value)}
              className="bg-[#231f21] border border-stone-850 text-stone-200 px-3.5 py-2 text-xs outline-none rounded-lg focus:border-[#bb9743]/40 flex-1 placeholder-stone-600 font-sans"
            />
          </div>
          <textarea 
            rows={2}
            placeholder="Yanıtınızı buraya yazın..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-3.5 text-xs sm:text-sm outline-none rounded-xl focus:border-[#bb9743]/40 resize-none placeholder-stone-600 font-sans"
          />
          <div className="flex justify-end gap-2 mt-1">
            <button 
              onClick={() => setIsReplying(false)}
              className="px-4 py-2 border border-stone-800 text-stone-400 hover:text-stone-300 text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer transition-colors"
            >
              İptal
            </button>
            <button 
              onClick={handleSend}
              className="px-5 py-2 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer transition-colors"
            >
              Yanıtı Gönder
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
ReviewCard.displayName = "ReviewCard";

function ReviewCarousel({ name, endpoint, sourceUrl }) {
  const [feed, setFeed] = useState(null);
  const [active, setActive] = useState(0);
  const gesture = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Yorumlar yüklenemedi");
        const data = await response.json();
        if (!data.success || !Array.isArray(data.reviews)) throw new Error("Geçersiz yorum yanıtı");
        setFeed(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFeed({ reviews: [], failed: true });
      });
    return () => controller.abort();
  }, [endpoint]);

  const reviews = feed?.reviews || [];
  const firstPage = Math.max(0, Math.min(active - 2, reviews.length - 5));
  const move = (delta) => setActive(index =>
    Math.max(0, Math.min(index + delta, reviews.length - 1))
  );
  const pageKeys = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    switch (event.key) {
      case "ArrowLeft": move(-1); break;
      case "ArrowRight": move(1); break;
      case "Home": setActive(0); break;
      case "End": setActive(reviews.length - 1); break;
      default: return;
    }
    event.preventDefault();
  };

  return (
    <section className="max-w-4xl mx-auto mb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#bb9743]/20 pb-3 mb-5">
        <h3 className="flex items-center gap-3 font-serif text-xl sm:text-2xl text-[#bb9743] font-bold">
          {name === "Google" && (
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 rounded-full bg-[#bb9743]/10 p-1.5 fill-current">
              <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.746-.08-1.32-.176-1.886H12.24z"/>
            </svg>
          )}
          {name} Yorumları{feed?.rating ? ` (${feed.rating}★)` : ""}
        </h3>
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[#dcb35c] underline underline-offset-4">
          {name}’da tüm yorumları gör
        </a>
      </div>
      {reviews.length ? (
        <>
          <div role="region" aria-label={name + " yorum galerisi"} tabIndex={0}
            className="touch-pan-y touch-pinch-zoom wrap-anywhere" onKeyDown={pageKeys}
            onTouchStart={e => { gesture.current = e.touches.length === 1 ? e.touches[0] : null; }}
            onTouchCancel={() => { gesture.current = null; }}
            onTouchEnd={e => {
              const start = gesture.current;
              gesture.current = null;
              if (!start) return;
              const dx = e.changedTouches[0].clientX - start.clientX;
              const dy = e.changedTouches[0].clientY - start.clientY;
              if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
            }}>
            <ReviewCard key={reviews[active].id} item={reviews[active]} />
            <p role="status" className="mt-4 text-center text-xs tabular-nums text-stone-400">
              {active + 1} / {reviews.length}
            </p>
          </div>
          {reviews.length > 1 && (
            <nav aria-label={name + " yorum sayfaları"} onKeyDown={pageKeys}
              className="mt-2 flex items-center justify-center gap-0.5 sm:gap-2 text-[#dcb35c]">
              <button type="button" aria-label="Önceki yorum" onClick={() => move(-1)} disabled={active === 0}
                className="grid h-11 w-9 sm:w-11 place-items-center disabled:opacity-35">
                <ChevronLeft className="size-5" />
              </button>
              {Array.from({ length: Math.min(5, reviews.length) }, (_, offset) => {
                const index = firstPage + offset;
                return (
                  <button key={index} type="button" aria-label={`${index + 1}. yorum`}
                    aria-current={index === active ? "page" : undefined}
                    onClick={() => setActive(index)}
                    className={`h-10 w-9 sm:w-10 rounded-full text-sm tabular-nums ${index === active ? "bg-[#bb9743] text-stone-950 font-bold" : "hover:bg-[#bb9743]/10"}`}>
                    {index + 1}
                  </button>
                );
              })}
              <button type="button" aria-label="Sonraki yorum" onClick={() => move(1)} disabled={active === reviews.length - 1}
                className="grid h-11 w-9 sm:w-11 place-items-center disabled:opacity-35">
                <ChevronRight className="size-5" />
              </button>
            </nav>
          )}
        </>
      ) : (
        <p className="text-sm text-stone-400" role="status">
          {!feed ? "Yorumlar yükleniyor…" : feed.failed || feed.configured === false ? "Yorumlara kaynak üzerinden ulaşabilirsiniz." : "Gösterilecek yorum bulunamadı."}
        </p>
      )}
    </section>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function YorumlarPage() {
  const [visibleCounts, setVisibleCounts] = useState({
    defter: 3
  });

  const [formData, setFormData] = useState({
    author: "",
    role: "",
    comment: "",
    rating: 5,
    location: ""
  });
  const [success, setSuccess] = useState(false);
  const [dbTestimonials, setDbTestimonials] = useState([]);
  const [dbLoading, setDbLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [submitting, setSubmitting] = useState(false);


  // Guest book carousel — now powered by DB testimonials that have images
  const [currentBookPage, setCurrentBookPage] = useState(0);
  const [imageError, setImageError] = useState(false);
  const viewer = useRef(null);
  const touchStart = useRef(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const requestVersion = useRef(0);
  const fetchDbTestimonials = async (background = false) => {
    const version = ++requestVersion.current;
    if (!background) setDbLoading(true);
    try {
      const res = await fetch("/api/testimonials");
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error("Yorumlar yüklenemedi.");
      if (version !== requestVersion.current) return;
      setDbTestimonials(data.testimonials || []);
      setDbError(false);
    } catch {
      if (!background && version === requestVersion.current) setDbError(true);
    } finally {
      if (version === requestVersion.current) setDbLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => {
      setMounted(true);
      fetchDbTestimonials();
    });
    const refresh = () => {
      if (!document.hidden) fetchDbTestimonials(true);
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      setImageError(false);
    });
  }, [currentBookPage]);

  // ── Loading skeleton (pre-hydration) ──────────────────────────────────────
  if (!mounted) {
    return (
      <div className="bg-[#231f21] text-[#F2EFE9] pt-10 pb-16 md:pt-12 md:pb-20 relative overflow-hidden min-h-screen">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />
        <Container className="relative z-10 max-w-5xl">
          <SectionTitle as="h1"
            title="Ziyaretçi Defteri & Yorumlar"
            className="max-md:mb-6 md:mb-7! md:[&>h1]:text-[2rem] lg:[&>h1]:text-4xl md:[&>span]:text-xs md:[&>div]:mt-2"
            subtitle="Sanat Mabedimizde İz Bırakan Misafirlerimizin Kaleminden"
            align="center"
          />
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-10 h-10 border-2 border-[#bb9743]/20 border-t-[#bb9743] rounded-full animate-spin" />
            <p className="text-stone-400 text-sm font-light">Yorumlar yükleniyor...</p>
          </div>
        </Container>
      </div>
    );
  }

  // ── Form submit ────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!formData.author.trim() || !formData.comment.trim()) {
      alert("Lütfen İsim ve Yorum alanlarını doldurunuz.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, image: "" })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setFormData({ author: "", role: "", comment: "", rating: 5, location: "" });
        requestVersion.current++;
        setDbLoading(false);
        setDbError(false);
        setDbTestimonials(items => [data.testimonial, ...items.filter(t => t._id !== data.testimonial._id)]);
        requestAnimationFrame(() => document.getElementById("defter-yorumlari")?.scrollIntoView({ behavior: "smooth" }));
        fetchDbTestimonials(true);
        setTimeout(() => setSuccess(false), 5000);
      } else {
        alert(data.error || "Yorum kaydedilemedi.");
      }
    } catch {
      alert("Bağlantı hatası oluştu.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleScrollToForm = () => {
    document.getElementById("yorum-ekle-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAddReply = async (reviewId, author, text) => {
    const result = await fetch("/api/testimonials", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reviewId,author,comment:text})});
    if (!result.ok) return alert("Yanıt kaydedilemedi.");
    const { testimonial } = await result.json();
    setDbTestimonials(items => items.map(item => item._id === reviewId
      ? { ...item, replies: [...(item.replies || []), { ...testimonial, text: testimonial.comment }] }
      : item));
  };

  const guestBookPages = dbTestimonials.filter(t => t.image?.trim());
  const defterReviews = dbTestimonials.filter(t => !t.image?.trim());
  const hasGuestBookPages = guestBookPages.length > 0;
  const currentPageData = hasGuestBookPages ? guestBookPages[currentBookPage % guestBookPages.length] : null;

  const handleNextPage = () => {
    setCurrentBookPage((prev) => (prev + 1) % guestBookPages.length);
  };
  const handlePrevPage = () => {
    setCurrentBookPage((prev) => (prev - 1 + guestBookPages.length) % guestBookPages.length);
  };

  const swipe = {
    onTouchStart(event) {
      touchStart.current = event.touches.length === 1 ? event.touches[0] : null;
    },
    onTouchEnd(event) {
      const start = touchStart.current;
      touchStart.current = null;
      if (!start || guestBookPages.length < 2 || window.innerWidth >= 768) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) handleNextPage();
        else handlePrevPage();
      }
    },
    onTouchCancel() { touchStart.current = null; },
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="bg-[#231f21] text-[#F2EFE9] pt-10 pb-16 md:pt-12 md:pb-20 relative overflow-hidden min-h-screen">
      
      {/* Sticky floating write comment button */}
      <button 
        onClick={handleScrollToForm}
        className="fixed bottom-6 left-6 z-40 bg-gradient-to-r from-[#bb9743] to-[#dcb35c] hover:from-[#dcb35c] hover:to-[#bb9743] text-stone-950 px-6 py-3.5 rounded-full font-sans text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-[0_8px_30px_rgba(187,151,67,0.35)] hover:scale-105 transition-all duration-300 border border-[#bb9743]/20 cursor-pointer"
      >
        <PenTool className="w-4 h-4 text-stone-950" />
        <span>Yorum Yaz</span>
      </button>

      {/* Background glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10 max-w-6xl">
        <SectionTitle as="h1"
          title="Ziyaretçi Defteri & Yorumlar"
          className="max-md:mb-6 md:mb-7! md:[&>h1]:text-[2rem] lg:[&>h1]:text-4xl md:[&>span]:text-xs md:[&>div]:mt-2"
          subtitle="Sanat Mabedimizde İz Bırakan Misafirlerimizin Kaleminden"
          align="center"
        />

        {/* ── 1. VISITOR BOOK CAROUSEL ── */}
        <div className="max-w-5xl mx-auto mt-7 mb-16 relative group max-md:mt-6 max-md:mb-20">
          <span className="text-[10px] tracking-[0.35em] uppercase text-[#bb9743] font-sans font-bold block text-center mb-5 flex items-center justify-center gap-1.5">
            <BookOpen className="w-4 h-4" /> FOTOĞRAFLI YORUMLAR
          </span>

          {!hasGuestBookPages ? (
            /* Empty state: shown until admin adds testimonials with images */
            <div className="max-w-xl mx-auto bg-[#1b191a]/60 border border-[#bb9743]/10 rounded-2xl p-10 text-center flex flex-col items-center gap-3">
              <BookOpen className="w-8 h-8 text-[#bb9743]/30" />
              <p className="text-stone-500 text-sm font-sans font-light">
                Ziyaretçi defteri henüz boş. Fotoğraflı yorumlar burada görünecek.
              </p>
            </div>
          ) : (
            <>
              <div className="md:contents max-w-md mx-auto rounded-2xl overflow-hidden border border-[#bb9743]/25 bg-[#1b191a] shadow-xl">
                <div className="max-w-xl md:max-w-[min(86%,54rem)] mx-auto relative border-2 border-[#bb9743]/30 rounded-2xl overflow-hidden shadow-2xl bg-stone-900 flex items-center justify-center group-hover:border-[#bb9743]/50 transition-all duration-350 max-md:w-full max-md:h-[clamp(14rem,100svh-29rem,30rem)] max-md:rounded-none max-md:border-0 max-md:shadow-none md:h-[clamp(22rem,100svh-20rem,35rem)]" {...swipe}>
                  {!imageError && (
                    <img aria-hidden="true" alt="" src={currentPageData.image}
                      className="md:hidden absolute inset-0 h-full w-full object-cover scale-110 blur-xl opacity-25 pointer-events-none" />
                  )}
                  {!imageError ? (
                    <img
                      src={currentPageData.image}
                      alt="Ziyaretçi Defteri Görseli"
                      onError={() => setImageError(true)}
                      className="relative w-full h-full object-contain md:object-cover transition-transform duration-[1.5s] md:group-hover:scale-102"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-8 text-center text-stone-600 gap-2">
                      <BookOpen className="w-8 h-8 opacity-45" />
                      <span className="text-xs font-sans">Görsel yüklenemedi</span>
                    </div>
                  )}
                  {!imageError && (
                    <button type="button" aria-label="Fotoğrafı büyüt" onClick={() => viewer.current.showModal()}
                      className="absolute inset-0 flex justify-end items-start p-3 cursor-zoom-in">
                      <span className="grid size-11 place-items-center rounded-full bg-[#1b191a]/80 border border-[#bb9743]/40 text-[#F2EFE9]">
                        <Maximize2 className="size-4" />
                      </span>
                    </button>
                  )}
                  <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 hidden md:flex justify-between items-center bg-[#231f21]/90 border border-[#bb9743]/30 px-4 py-2 rounded-xl shadow-lg select-none">
                    <span className="font-sans text-xs text-[#bb9743] font-bold uppercase tracking-wider">{currentPageData.author}</span>
                    <span className="text-[10px] text-stone-400 uppercase tracking-widest font-sans font-medium">{currentPageData.date}</span>
                  </div>
                </div>

                <div className="md:contents grid grid-cols-[auto_1fr_auto] items-center gap-2 border-t border-[#bb9743]/20 px-3 py-3">
                  <div className="md:hidden col-start-2 row-start-1 text-center min-w-0 wrap-anywhere" aria-live="polite">
                    <div className="text-sm font-serif font-bold text-[#dcb35c]">
                      {currentPageData.author === "Ziyaretçi Görseli" ? null : currentPageData.author}
                      {guestBookPages.length > 1 && (
                        <span className="block font-sans text-xs tracking-[.16em] tabular-nums">
                          {currentBookPage + 1} / {guestBookPages.length}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-stone-300">{currentPageData.date}</span>
                  </div>
                  {/* Navigation arrows */}
                  {guestBookPages.length > 1 && (
                    <>
                      <button
                        onClick={handlePrevPage}
                        className="col-start-1 row-start-1 max-md:size-11 max-md:grid max-md:place-items-center md:absolute md:left-0 md:top-[51%] md:-translate-y-1/2 bg-[#1b191a] hover:bg-[#bb9743] border border-[#bb9743]/30 hover:border-transparent text-[#bb9743] hover:text-stone-950 p-2.5 rounded-full shadow-lg transition-all duration-300 z-10 cursor-pointer"
                        aria-label="Önceki Sayfa"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleNextPage}
                        className="col-start-3 row-start-1 max-md:size-11 max-md:grid max-md:place-items-center md:absolute md:right-0 md:top-[51%] md:-translate-y-1/2 bg-[#1b191a] hover:bg-[#bb9743] border border-[#bb9743]/30 hover:border-transparent text-[#bb9743] hover:text-stone-950 p-2.5 rounded-full shadow-lg transition-all duration-300 z-10 cursor-pointer"
                        aria-label="Sonraki Sayfa"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      {/* Dots */}
                      <div className="hidden md:flex justify-center gap-2 mt-4">
                        {guestBookPages.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentBookPage(idx)}
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                              currentBookPage === idx ? "bg-[#bb9743] w-5" : "bg-stone-700 hover:bg-stone-500"
                            } cursor-pointer`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
              <dialog ref={viewer} aria-label="Fotoğraflı yorum" {...swipe}
                className="m-auto bg-transparent text-[#F2EFE9] max-w-none max-h-none backdrop:bg-black/95"
                onClick={event => { if (event.target === viewer.current) viewer.current.close(); }}>
                <button type="button" aria-label="Fotoğrafı kapat" onClick={() => viewer.current.close()}
                  className="fixed right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 grid size-11 place-items-center rounded-full bg-[#231f21]/90 border border-[#bb9743]/40">
                  <X className="size-5" />
                </button>
                {imageError ? <p>Görsel yüklenemedi</p> : (
                  <img src={currentPageData.image} alt="Büyütülmüş ziyaretçi defteri sayfası" className="w-screen h-dvh object-contain" />
                )}
              </dialog>
            </>
          )}
        </div>

        <ReviewCarousel
          name="Google"
          endpoint="/api/google-reviews"
          sourceUrl="https://maps.google.com/?cid=17850634785672620838"
        />
        {tripadvisorEnabled && <TripadvisorReviews />}

        {/* ── 3. VISITOR BOOK SECTION ── */}
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
          <h3 className="font-serif text-xl sm:text-2xl text-[#bb9743] tracking-wider mb-2 flex items-center gap-2.5 font-bold border-b border-[#bb9743]/20 pb-3">
            <Award className="w-5.5 h-5.5 text-[#bb9743]" />
            Ziyaretçi Defterinden Süzülen Satırlar
          </h3>

          <div id="defter-yorumlari" className="grid grid-cols-1 gap-6 scroll-mt-28">
            {dbLoading ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#bb9743]" />
                <span className="text-xs text-stone-500">Ziyaretçi defteri yükleniyor...</span>
              </div>
            ) : dbError ? (
              <div className="max-w-md mx-auto bg-[#1b191a]/85 border border-red-500/20 p-8 rounded-2xl text-center flex flex-col items-center gap-4 shadow-2xl mt-6 w-full">
                <AlertTriangle className="w-10 h-10 text-red-400" />
                <h3 className="font-serif text-[#F2EFE9] text-base font-bold">Yorumlar Yüklenemedi</h3>
                <p className="text-stone-400 text-xs font-light leading-relaxed">Bağlantı sorunu nedeniyle ziyaretçi defteri yüklenemedi. Lütfen tekrar deneyin.</p>
                <button 
                  onClick={() => fetchDbTestimonials()}
                  className="px-6 py-2 border border-[#bb9743]/40 text-[#bb9743] hover:bg-[#bb9743]/20 text-xs font-bold tracking-wider rounded-full transition-colors cursor-pointer"
                >
                  Yeniden Dene
                </button>
              </div>
            ) : defterReviews.length === 0 ? (
              <div className="bg-[#1b191a]/40 border border-[#bb9743]/10 rounded-2xl p-10 text-center flex flex-col items-center gap-3">
                <MessageSquare className="w-8 h-8 text-[#bb9743]/30" />
                <p className="text-stone-500 text-sm font-sans font-light">Ziyaretçi defteri henüz boş.</p>
              </div>
            ) : (
              defterReviews.slice(0, visibleCounts.defter).map((item) => (
                <ReviewCard
                  key={item.id || item._id}
                  item={item}
                  onAddReply={handleAddReply}
                />
              ))
            )}
          </div>

          {!dbLoading && defterReviews.length > visibleCounts.defter && (
            <div className="flex justify-center mt-6">
              <Button 
                onClick={() => setVisibleCounts(prev => ({ ...prev, defter: prev.defter + 3 }))}
                variant="outline"
                className="px-10 py-4 text-xs font-bold tracking-[0.2em] border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 shadow-md cursor-pointer"
              >
                Daha Fazla Ziyaretçi Yorumu Göster
              </Button>
            </div>
          )}
        </div>

        {/* ── 4. SUBMISSION FORM ── */}
        <div 
          id="yorum-ekle-form" 
          className="max-w-2xl mx-auto mt-24 bg-[#1b191a]/85 border border-[#bb9743]/15 p-8 md:p-12 relative shadow-2xl rounded-[28px] scroll-mt-24"
        >
          {/* Corner decorations */}
          <div className="absolute top-5 left-5 w-6 h-6 border-t border-l border-[#bb9743]/20 rounded-tl-xl" />
          <div className="absolute top-5 right-5 w-6 h-6 border-t border-r border-[#bb9743]/20 rounded-tr-xl" />
          <div className="absolute bottom-5 left-5 w-6 h-6 border-b border-l border-[#bb9743]/20 rounded-bl-xl" />
          <div className="absolute bottom-5 right-5 w-6 h-6 border-b border-r border-[#bb9743]/20 rounded-br-xl" />

          <h3 className="font-serif text-2xl md:text-3xl text-[#bb9743] tracking-wider mb-2 flex items-center gap-2.5 font-bold relative z-10">
            <PenTool className="w-6 h-6 text-[#bb9743]" />
            Ziyaretçi Defterine Yazın
          </h3>
          
          <p className="text-sm md:text-base text-stone-300 font-sans leading-relaxed font-normal mb-8 relative z-10">
            Sergi veya atölye deneyiminiz hakkındaki değerli düşüncelerinizi bizimle paylaşın. Gönderilen yorumlar anında defterimizdeki yerini alacaktır.
          </p>

          {success && (
            <div className="bg-[#bb9743]/5 border border-[#bb9743]/20 p-5 text-stone-200 text-xs font-normal leading-relaxed mb-8 rounded-xl flex items-start gap-2.5 relative z-10">
              <ShieldCheck className="w-5.5 h-5.5 text-[#bb9743] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#bb9743] font-serif font-bold text-sm block mb-1">Yorumunuz Eklendi!</span>
                Yorumunuz yayımlandı. Teşekkür ederiz.
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
            
            {/* Author name */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Adınız Soyadınız *</label>
              <input 
                type="text" 
                required
                placeholder="örn. Elif Yılmaz"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all placeholder-stone-600 font-sans"
              />
            </div>

            {/* Role & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Mesleğiniz / Unvanınız</label>
                <input 
                  type="text" 
                  placeholder="İsteğe bağlı"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all placeholder-stone-600 font-sans"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Şehir / Ülke</label>
                <input 
                  type="text" 
                  placeholder="İsteğe bağlı"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all placeholder-stone-600 font-sans"
                />
              </div>
            </div>

            {/* Star rating */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Değerlendirmeniz</label>
              <div className="flex items-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star} 
                    type="button" 
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="text-[#bb9743] hover:scale-120 transition-all cursor-pointer"
                  >
                    <Star className={`w-7 h-7 ${formData.rating >= star ? "fill-[#bb9743]" : ""}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Deneyiminiz ve Değerli Görüşleriniz *</label>
              <textarea 
                required
                rows={5}
                placeholder="Rhapsodos Mozaik Sergi Evi veya atölyemizdeki deneyimlerinizi anlatın..."
                value={formData.comment}
                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all resize-none placeholder-stone-600 font-sans"
              />
            </div>

            <Button 
              type="submit" disabled={submitting}
              variant="secondary" 
              className="w-full text-xs sm:text-sm font-bold tracking-[0.2em] mt-3 py-5 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 shadow-[0_6px_20px_rgba(187,151,67,0.25)] btn-gold-glow cursor-pointer font-sans"
            >
              Yazıyı Deftere Ekle
            </Button>
          </form>
        </div>

      </Container>
    </div>
  );
}
