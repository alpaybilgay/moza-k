"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Calendar } from "lucide-react";
import Container from "../common/Container";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Hide Navbar for admin paths
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  // Handle scroll event to add backdrop opacity
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Ana Sayfa", href: "/" },
    { name: "Hakkında", href: "/hakkinda" },
    { name: "Rezervasyon", href: "/rezervasyon" },
    { name: "Yorumlar", href: "/yorumlar" },
    { name: "Basında Rhapsodos", href: "/basinda" },
    { name: "Blog", href: "/blog" },
    { name: "İletişim", href: "/iletisim" },
    { name: "Atölye", href: "/atolye" },
  ];

  return (
    <>
      {/* 🌟 Top Dark Gradient Mask for Maximum Legibility over Light Hero Images */}
      <div className="fixed top-0 left-0 right-0 h-[140px] header-shadow-mask z-45 pointer-events-none" />

      <nav
        className={`fixed top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-[1320px] z-50 rounded-2xl transition-all duration-500 ${
          scrolled
            ? "bg-[#1b191a]/90 border border-[#bb9743]/20 shadow-[0_15px_40px_rgba(0,0,0,0.6)] backdrop-blur-md py-3.5 px-4 md:px-6"
            : "bg-[#1b191a]/30 border border-[#bb9743]/5 backdrop-blur-sm py-5 px-3"
        }`}
      >
        <Container className="px-0 md:px-4">
          <div className="flex items-center justify-between">
            
            {/* Logo - Serif and High Legibility */}
            <Link href="/" className="flex flex-col group select-none">
              <span className="font-serif text-2xl md:text-3xl tracking-[0.14em] text-[#bb9743] font-bold transition-all duration-300 group-hover:text-[#dcb35c]">
                RHAPSODOS
              </span>
              <span className="text-[9px] tracking-[0.42em] text-[#F2EFE9]/80 -mt-0.5 uppercase font-medium">
                Mozaik • Çanakkale
              </span>
            </Link>

            {/* Desktop Navigation Links - Bold, Sans-Serif and High Contrast */}
            <div className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => {
                const isActive = mounted ? pathname === link.href : false;
                const isRezervasyon = link.href === "/rezervasyon";

                if (isRezervasyon) {
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="inline-flex items-center gap-2 border border-[#bb9743]/70 hover:border-[#bb9743] bg-[#bb9743]/10 hover:bg-[#bb9743]/20 text-[#bb9743] hover:text-[#dcb35c] text-[11px] tracking-[0.15em] uppercase font-sans font-bold py-2.5 px-6 rounded-full transition-all duration-300 shadow-[0_4px_15px_rgba(0,0,0,0.2)] btn-gold-glow cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {link.name}
                    </Link>
                  );
                }

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`font-sans text-[13px] tracking-[0.12em] font-medium uppercase transition-all duration-300 py-1.5 relative ${
                      isActive
                        ? "text-[#bb9743] font-semibold"
                        : "text-[#F2EFE9] hover:text-[#bb9743]"
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#bb9743] rounded-full shadow-[0_0_8px_#bb9743]" />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* CTA & Mobile Hamburger Button */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-[#F2EFE9] hover:text-[#bb9743] focus:outline-none lg:hidden transition-colors cursor-pointer"
                aria-label="Menüyü Aç"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </Container>

        {/* Mobile Navigation Drawer with Softer rounded corners & high contrast */}
        <div
          className={`absolute left-0 right-0 top-[calc(100%+12px)] bg-[#1c1a1b]/95 border border-[#bb9743]/20 backdrop-blur-xl rounded-2xl z-40 transition-all duration-400 ease-out transform shadow-[0_20px_50px_rgba(0,0,0,0.7)] ${
            isOpen
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
              : "opacity-0 -translate-y-4 scale-95 pointer-events-none"
          }`}
        >
          <div className="flex flex-col justify-center items-center gap-5 py-8 px-6">
            {navLinks.map((link) => {
              const isActive = mounted ? pathname === link.href : false;
              const isRezervasyon = link.href === "/rezervasyon";

              if (isRezervasyon) {
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="w-full max-w-[280px] flex items-center justify-center gap-2 border border-[#bb9743] bg-[#bb9743]/10 hover:bg-[#bb9743]/20 text-[#bb9743] hover:text-[#dcb35c] text-xs tracking-[0.15em] uppercase font-sans font-bold py-3 px-6 rounded-full transition-all cursor-pointer btn-gold-glow"
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                    {link.name}
                  </Link>
                );
              }

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`font-sans text-sm tracking-[0.15em] uppercase transition-all duration-300 py-1.5 hover:text-[#bb9743] ${
                    isActive ? "text-[#bb9743] font-bold" : "text-[#F2EFE9]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
