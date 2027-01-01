import React from "react";

export default function SectionTitle({
  title,
  as: Heading = "h2",
  subtitle,
  align = "center", // left, center, right
  className = ""
}) {
  const alignmentStyles = {
    left: "text-left items-start",
    center: "text-center items-center",
    right: "text-right items-end"
  };

  return (
    <div className={`flex flex-col mb-12 md:mb-16 ${alignmentStyles[align]} ${className}`}>
      {subtitle && (
        <span className="font-sans text-xs md:text-sm tracking-[0.25em] text-[#bb9743]/90 uppercase mb-2 font-semibold">
          {subtitle}
        </span>
      )}
      
      <Heading className="font-serif text-3xl md:text-4xl lg:text-5xl text-[#F2EFE9] font-bold tracking-wide leading-tight">
        {title}
      </Heading>
      
      {/* Mosaic Decorative Line */}
      <div className="flex items-center gap-1 mt-4">
        <span className="h-[1px] w-8 bg-[#bb9743]/30" />
        <span className="w-2 h-2 rotate-45 border border-[#bb9743] bg-[#8c6b24]" />
        <span className="w-1.5 h-1.5 rotate-45 bg-[#bb9743]" />
        <span className="w-2 h-2 rotate-45 border border-[#bb9743] bg-[#8c6b24]" />
        <span className="h-[1px] w-8 bg-[#bb9743]/30" />
      </div>
    </div>
  );
}
