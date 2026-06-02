import React from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";
import Button from "../common/Button";
import { mockBlogs } from "../../data/mockBlogs";

export default function BlogPreview() {
  // Get latest 2 blogs for preview
  const recentBlogs = mockBlogs.slice(0, 2);

  return (
    <section className="bg-[#231f21] text-[#F2EFE9] py-32 relative overflow-hidden border-t border-[#bb9743]/15">
      
      {/* Soft Decorative Ambient Glow - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/3 left-10 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />

      <Container>
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
          <SectionTitle 
            title="Sanat & Mitoloji Yazıları" 
            subtitle="Taşların Altındaki Hikayeler"
            align="left"
            className="mb-0 md:mb-0"
          />
          <Button 
            href="/blog" 
            variant="outline" 
            className="hidden md:inline-flex items-center gap-2.5 px-8 py-3.5 text-xs sm:text-sm font-bold tracking-[0.2em] group border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 btn-gold-glow"
          >
            Tüm Yazıları Oku
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
          {recentBlogs.map((post) => (
            <div 
              key={post.id}
              className="group flex flex-col md:flex-row bg-[#1b191a] border border-[#bb9743]/12 hover:border-[#bb9743]/35 shadow-2xl overflow-hidden transition-all duration-500 rounded-2xl gold-card-hover relative"
            >
              {/* Antique Corner Ornaments */}
              <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-[#bb9743]/15 pointer-events-none group-hover:border-[#bb9743]/45 transition-all duration-500 rounded-tl-md z-20" />
              <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-[#bb9743]/15 pointer-events-none group-hover:border-[#bb9743]/45 transition-all duration-500 rounded-tr-md z-20" />
              
              {/* Tiny Mosaic Accents at the Bottom Corners */}
              <div className="absolute bottom-3 left-3 flex gap-0.5 pointer-events-none opacity-40 group-hover:opacity-80 transition-all duration-500 z-20">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743] block" />
                <span className="w-1 h-1 rotate-45 bg-stone-500 block" />
              </div>
              <div className="absolute bottom-3 right-3 flex gap-0.5 pointer-events-none opacity-40 group-hover:opacity-80 transition-all duration-500 z-20">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743] block" />
                <span className="w-1 h-1 rotate-45 bg-stone-500 block" />
              </div>
              {/* Image box - with gradient overlay & soft curves */}
              <div className="w-full md:w-[42%] aspect-[4/3] md:aspect-auto relative overflow-hidden shrink-0">
                <img 
                  src={post.image} 
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#1b191a] via-transparent to-transparent opacity-90 pointer-events-none" />
              </div>

              {/* Text content box - increased padding and typography size for legibility */}
              <div className="p-8 md:p-9 flex flex-col justify-between flex-1 gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3 text-xs font-sans tracking-wider uppercase text-[#bb9743] font-bold">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
                      {post.category}
                    </span>
                    <span className="w-1.5 h-1.5 bg-[#bb9743]/40 rotate-45" />
                    <span className="text-[#b5ac98] font-normal">{post.date}</span>
                  </div>
                  
                  <h3 className="font-serif text-2xl text-[#F2EFE9] group-hover:text-[#bb9743] transition-colors duration-300 font-bold leading-snug">
                    {post.title}
                  </h3>

                  <p className="text-stone-200 text-base leading-relaxed font-normal line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#2c282a] mt-auto">
                  <span className="text-sm text-stone-300 font-normal flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#bb9743]" />
                    {post.readTime}
                  </span>
                  
                  <Button 
                    href={`/blog/${post.slug}`} 
                    variant="text" 
                    className="text-sm font-sans font-bold tracking-widest text-[#bb9743] hover:text-[#dcb35c] flex items-center gap-2 group py-1 border-b border-transparent hover:border-[#bb9743]/30 cursor-pointer"
                  >
                    Devamını Oku
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile-only view-all button */}
        <div className="flex justify-center md:hidden mt-6">
          <Button 
            href="/blog" 
            variant="outline" 
            className="w-full text-xs sm:text-sm font-bold tracking-[0.2em] py-4.5 border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300"
          >
            Tüm Yazıları Oku
          </Button>
        </div>
      </Container>
    </section>
  );
}
