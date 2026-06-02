import React from "react";
import { BookOpen, ArrowRight } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";
import { mockBlogs } from "../../data/mockBlogs";

export const metadata = {
  title: "Sanat & Mitoloji Yazıları | Rhapsodos Mozaik",
  description: "Troya destanı, antik mozaik teknikleri, Çanakkale arkeoloji kültürü üzerine hazırladığımız sanatsal makaleler ve hikayeler.",
};
export default function BlogListingPage() {
  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-12 md:py-20 relative overflow-hidden">
      
      {/* Background Decorative Gold Ambient Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="max-w-[1300px] relative z-10">
        <SectionTitle 
          title="Sanat & Mitoloji Yazıları" 
          subtitle="Taşların Hafızasındaki Destanlar"
          align="center"
        />

        <div className="flex flex-col gap-10 md:gap-16 w-full mt-10">
          {mockBlogs.map((post, index) => {
            const isEven = index % 2 === 0;
            return (
              <div 
                key={post.id}
                className={`w-full md:w-[80%] lg:w-[72%] ${isEven ? 'self-start' : 'self-end'} group flex flex-col sm:flex-row items-center gap-4 sm:gap-6 md:gap-8 p-4 md:p-6 bg-[#1b191a]/30 border border-stone-850/60 rounded-3xl transition-all duration-500 hover:bg-[#1b191a]/60 hover:border-[#bb9743]/20 hover:shadow-2xl`}
              >
                {/* Blog Image Container - Left Side */}
                <div className="w-full sm:w-44 sm:h-32 md:w-64 md:h-44 shrink-0 overflow-hidden rounded-2xl border border-stone-850 group-hover:border-[#bb9743]/30 transition-all duration-500 bg-stone-900">
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>

                {/* Text Section - Right Side */}
                <div className="flex-1 text-left w-full flex flex-col justify-between py-1 h-full min-h-[140px] gap-3">
                  <div className="flex flex-col gap-2">
                    {/* Category & Date */}
                    <div className="flex items-center gap-2 text-[10px] md:text-xs font-sans tracking-wider uppercase text-[#bb9743] font-semibold">
                      <span>{post.category}</span>
                      <span className="w-1.5 h-1.5 bg-stone-850 rotate-45" />
                      <span className="text-stone-300 font-normal">{post.date}</span>
                    </div>

                    {/* Blog Title */}
                    <h3 className="font-serif text-base sm:text-lg md:text-xl lg:text-2xl text-[#F2EFE9] group-hover:text-[#bb9743] transition-colors duration-300 font-bold leading-snug">
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-stone-200 text-xs md:text-sm leading-relaxed font-normal line-clamp-2 md:line-clamp-3 font-sans">
                      {post.excerpt}
                    </p>
                  </div>

                  {/* Footer Info & Read Button */}
                  <div className="flex items-center justify-between pt-3 border-t border-stone-900 mt-2 font-normal text-stone-400 text-xs">
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-stone-550" />
                      {post.readTime}
                    </span>

                    <Button 
                      href={`/blog/${post.slug}`} 
                      variant="text" 
                      className="text-xs font-serif tracking-widest flex items-center gap-1 group py-1 text-stone-300 hover:text-[#bb9743] transition-colors duration-300"
                    >
                      Oku
                      <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </div>
  );
}
