import React from "react";

export default function HighlightBlock({ children, html, className = "" }) {
  return (
    <aside
      data-highlight-block="true"
      className={`w-full mx-auto relative glass-panel rounded-[28px] p-6 md:p-8 overflow-hidden shadow-3xl text-center ${className}`}
    >
      <span className="absolute top-5 left-5 w-6 h-6 border-t border-l border-[#bb9743]/30 rounded-tl-xl" />
      <span className="absolute top-5 right-5 w-6 h-6 border-t border-r border-[#bb9743]/30 rounded-tr-xl" />
      <span className="absolute bottom-5 left-5 w-6 h-6 border-b border-l border-[#bb9743]/30 rounded-bl-xl" />
      <span className="absolute bottom-5 right-5 w-6 h-6 border-b border-r border-[#bb9743]/30 rounded-br-xl" />

      {html === undefined ? (
        <blockquote className="font-serif text-xl sm:text-2xl lg:text-[26px] leading-relaxed italic text-[#F2EFE9] relative z-10">
          {children}
        </blockquote>
      ) : (
        <blockquote
          className="font-serif text-xl sm:text-2xl lg:text-[26px] leading-relaxed italic text-[#F2EFE9] relative z-10"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </aside>
  );
}
