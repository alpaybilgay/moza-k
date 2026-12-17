import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Clock, Calendar } from "lucide-react";
import Container from "../../../components/common/Container";
import Button from "../../../components/common/Button";
import { content } from "../../../lib/content";
import sanitize from "sanitize-html";
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await content("blogs", slug);
  
  return {
    alternates: {canonical: "/blog/" + slug},
    title: post ? `${post.title} | Rhapsodos Mozaik` : "Yazı Bulunamadı | Rhapsodos Mozaik",
    description: post ? post.excerpt : "İstenen sanat ve mitoloji yazısı bulunamadı.",
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = await content("blogs", slug);

  return (
    <article className="bg-[#F8F6F0] text-stone-900 min-h-screen py-12 md:py-20 relative font-sans">
      
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@type":"BlogPosting",headline:post.title,image:post.image,datePublished:post.createdAt}).replaceAll("<","\\u003c")}} />
      <Container className="max-w-4xl">
        {/* Back Link */}
        <Link 
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs text-orange-850 hover:text-orange-950 tracking-widest uppercase font-serif font-semibold mb-8 group"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
          Yazılara Geri Dön
        </Link>

        {/* Category & Date */}
        <div className="flex items-center gap-3 text-xs tracking-wider uppercase text-orange-700 font-semibold mb-4">
          <span>{post.category}</span>
          <span className="w-1 h-1 bg-stone-400 rotate-45" />
          <span className="text-stone-500 font-light flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {post.date}
          </span>
        </div>

        {/* Big Heading */}
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-stone-950 tracking-wide font-normal leading-[1.15] mb-6">
          {post.title}
        </h1>

        {/* Post Summary */}
        <p className="text-stone-800 text-base md:text-lg font-normal leading-relaxed border-l-2 border-orange-850 pl-4 py-1.5 mb-10 italic">
          {post.excerpt}
        </p>

        {/* Cover Image */}
        <div className="w-full aspect-[16/9] bg-stone-900 border border-stone-250 shadow-xl overflow-hidden mb-12">
          <img 
            src={post.image} 
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Detailed HTML Content */}
        <div 
          className="prose prose-stone max-w-none text-stone-900 text-sm md:text-base leading-relaxed font-normal flex flex-col gap-6"
          dangerouslySetInnerHTML={{ __html: sanitize(post.content,{allowedTags: [...sanitize.defaults.allowedTags,"img"],allowedSchemes:["http","https","mailto"],allowProtocolRelative:false}) }}
        />

        {/* Reading Page Footer */}
        <div className="border-t border-stone-250 pt-8 mt-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <span className="text-xs text-stone-600 font-normal flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-orange-850" />
            {post.readTime}
          </span>

          <Link 
            href="/rezervasyon"
            className="inline-flex items-center gap-2 border border-orange-850 hover:bg-orange-850/5 text-orange-850 text-xs font-serif tracking-widest uppercase py-3 px-6 transition-all duration-300 font-semibold"
          >
            Sergiye Rezervasyon Yap
          </Link>
        </div>

      </Container>
    </article>
  );
}
