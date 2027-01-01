import React from "react";
import { Link } from "react-router";
import { ArrowLeft, Clock, Calendar } from "lucide-react";
import Container from "../../../components/common/Container";
import { dateLabel, optimizedImage, publicationDate } from "../../../lib/contentSeo.mjs";
import { blogModified } from "../../../lib/seo.mjs";
import BlogContent from "../../../components/blog/BlogContent";

export default function BlogPostPage({ item: post }) {
  const published = publicationDate(post);
  const updated = blogModified(post);
  const showUpdated = updated && (!published || dateLabel(updated) !== dateLabel(published));
  return (
    <article className="bg-[#231f21] text-[#F2EFE9] min-h-screen py-8 md:py-14 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[760px] h-[520px] pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.12)_0%,transparent_70%)]" />
      <div className="absolute bottom-0 right-0 w-[520px] h-[520px] pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.07)_0%,transparent_70%)]" />
      
      <Container className="max-w-6xl relative z-10">
        {/* Back Link */}
        <Link 
          to="/blog"
          className="inline-flex items-center gap-2 text-[11px] sm:text-xs text-[#bb9743] hover:text-[#dcb35c] tracking-[0.2em] uppercase font-sans font-bold mb-8 group transition-colors"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Yazılara Geri Dön
        </Link>

        <header className="max-w-5xl mx-auto text-center mb-9 md:mb-12">
          {/* Category & Date */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] sm:text-xs tracking-[0.18em] uppercase font-bold mb-5">
            <span className="h-px w-8 sm:w-14 bg-[#bb9743]/45" />
            <span className="text-[#dcb35c]">{post.category}</span>
            <span className="w-1.5 h-1.5 bg-[#bb9743] rotate-45" />
            <span className="text-[#b5ac98] font-normal flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#bb9743]" />
              {published ? <time dateTime={published}>{dateLabel(published)}</time> : post.date}
            </span>
            <span className="h-px w-8 sm:w-14 bg-[#bb9743]/45" />
          </div>

          {showUpdated && (
            <p className="mb-4 text-xs text-[#b5ac98]">
              Güncelleme <time dateTime={updated}>{dateLabel(updated)}</time>
            </p>
          )}

          {/* Big Heading */}
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[#bb9743] tracking-[0.04em] font-normal leading-[1.12] mb-6 drop-shadow-[0_5px_14px_rgba(0,0,0,0.45)]">
            {post.title}
          </h1>

          {/* Post Summary */}
          <p className="max-w-3xl mx-auto text-[#c5bcad] text-sm sm:text-base md:text-lg font-light leading-relaxed italic">
            {post.excerpt}
          </p>

          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] tracking-[0.12em] uppercase text-[#9f9789]">
            <Clock className="w-3.5 h-3.5 text-[#bb9743]" />
            {post.readTime}
          </div>
        </header>

        {/* Cover Image */}
        <div className="w-full max-w-5xl mx-auto aspect-[16/8] sm:aspect-[16/7] bg-[#181516] border border-[#bb9743]/20 rounded-[24px] md:rounded-[32px] shadow-[0_22px_60px_rgba(0,0,0,0.45)] overflow-hidden mb-10 md:mb-14 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(187,151,67,0.08)_0%,transparent_68%)]" />
          <img 
            src={optimizedImage(post.image, 1200)}
            fetchPriority="high"
            decoding="async"
            alt={post.title}
            className="w-full h-full object-contain p-3 sm:p-6 relative z-10"
          />
        </div>

        {/* Detailed HTML Content */}
        <div className="blog-reading-surface max-w-5xl mx-auto relative overflow-hidden border border-[#bb9743]/35 rounded-[24px] md:rounded-[30px] px-5 py-8 sm:px-10 sm:py-10 md:px-14 md:py-12 shadow-[0_24px_70px_rgba(0,0,0,0.38),inset_0_0_45px_rgba(140,107,36,0.08)]">
          <span className="absolute top-5 left-5 w-8 h-8 border-t border-l border-[#8c6b24]/45 rounded-tl-xl" />
          <span className="absolute top-5 right-5 w-8 h-8 border-t border-r border-[#8c6b24]/45 rounded-tr-xl" />
          <span className="absolute bottom-5 left-5 w-8 h-8 border-b border-l border-[#8c6b24]/45 rounded-bl-xl" />
          <span className="absolute bottom-5 right-5 w-8 h-8 border-b border-r border-[#8c6b24]/45 rounded-br-xl" />

          <div className="max-w-4xl mx-auto relative z-10">
            <div className="flex items-center justify-center gap-3 mb-8 md:mb-10" aria-hidden="true">
              <span className="h-px w-14 sm:w-24 bg-gradient-to-r from-transparent to-[#8c6b24]/65" />
              <span className="w-2 h-2 rotate-45 border border-[#8c6b24] bg-[#bb9743]/20" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#8c6b24]" />
              <span className="w-2 h-2 rotate-45 border border-[#8c6b24] bg-[#bb9743]/20" />
              <span className="h-px w-14 sm:w-24 bg-gradient-to-l from-transparent to-[#8c6b24]/65" />
            </div>
            <BlogContent content={post.content} />
          </div>
        </div>

        {/* Reading Page Footer */}
        <div className="max-w-4xl mx-auto border-t border-[#bb9743]/20 pt-8 mt-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <span className="block font-serif text-xl text-[#dcb35c] mb-1">Rhapsodos Mozaik</span>
            <span className="text-xs text-[#9f9789] font-light tracking-wide">Taş, mitoloji ve anlatının buluştuğu yer</span>
          </div>
          <Link 
            to="/rezervasyon"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 text-xs font-bold tracking-[0.18em] uppercase py-3.5 px-7 rounded-full transition-all duration-300 shadow-[0_8px_24px_rgba(187,151,67,0.2)]"
          >
            Sergiye Rezervasyon Yap
          </Link>
        </div>

      </Container>
    </article>
  );
}
