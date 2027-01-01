import React from "react";
import { Link } from "react-router";

export default function Button({
  children,
  href,
  onClick,
  variant = "primary", // primary (gold), secondary (terracotta), outline, text
  type = "button",
  className = "",
  disabled = false,
  ...props
}) {
  const baseStyles = "inline-flex items-center justify-center font-serif tracking-widest text-xs uppercase transition-all duration-300 rounded-none py-3 px-6 cursor-pointer focus:outline-none";
  
  const variants = {
    primary: "bg-transparent text-[#bb9743] border border-[#bb9743]/50 hover:border-[#bb9743] hover:bg-[#bb9743]/5 hover:shadow-[0_0_15px_rgba(187,151,67,0.15)]",
    secondary: "bg-[#bb9743] hover:bg-[#8c6b24] text-[#121011] font-bold border border-[#bb9743]/30 hover:shadow-[0_0_15px_rgba(187,151,67,0.2)]",
    outline: "bg-transparent text-stone-300 border border-stone-850 hover:border-[#bb9743]/60 hover:text-[#bb9743]",
    text: "bg-transparent text-[#bb9743] hover:text-[#dcb35c] p-0 border-b border-transparent hover:border-[#bb9743] font-serif"
  };

  const combinedStyles = `${baseStyles} ${variants[variant]} ${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`;

  if (href) {
    return (
      <Link to={href} reloadDocument={/^\/(blog|basinda|deneyim)\//.test(href)} className={combinedStyles} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={combinedStyles}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
