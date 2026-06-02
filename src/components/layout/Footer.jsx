"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, Phone, MapPin } from "lucide-react";
import Container from "../common/Container";

export default function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  // Hide footer on admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-[#1b191a] border-t border-[#bb9743]/15 text-[#ded5be] font-sans relative overflow-hidden">
      
      {/* Absolute Decorative Gold Gradients - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-0 right-1/4 w-80 h-80 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />

      <Container className="pt-16 pb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12 border-b border-[#2c282a]">
          
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex flex-col select-none">
              <span className="font-serif text-xl tracking-[0.2em] text-[#bb9743] font-bold">
                RHAPSODOS
              </span>
              <span className="text-[10px] tracking-[0.45em] text-[#F2EFE9]/90 -mt-1 uppercase">
                Mozaik • Çanakkale
              </span>
            </Link>
            <p className="text-[#b5ac98] text-sm leading-relaxed mt-2 font-light">
              Çanakkale’de Troya destanını ve antik mozaik sanatını; özgün sergi anlatıları, mitolojik portreler ve ellerinizi taşa değdireceğiniz butik atölyelerle yaşatıyoruz.
            </p>
            {/* Poetical Quote */}
            <span className="italic text-xs text-[#bb9743] font-serif border-l border-[#bb9743]/30 pl-3 py-1 mt-1 block">
              \"Kırık parçaların uyumlu dansı, antik Troya'nın ebedi hatırası.\"
            </span>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-4">
            <h3 className="font-serif text-[#bb9743] uppercase tracking-widest text-sm font-semibold border-b border-[#2c282a] pb-2">
              Kategoriler
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm font-light text-[#b5ac98]">
              <li>
                <Link href="/hakkinda" className="hover:text-[#bb9743] transition-colors">
                  Atölye Hakkında
                </Link>
              </li>
              <li>
                <Link href="/rezervasyon" className="hover:text-[#bb9743] transition-colors">
                  Sergi & Atölye Kayıt
                </Link>
              </li>
              <li>
                <Link href="/yorumlar" className="hover:text-[#bb9743] transition-colors">
                  Ziyaretçi Yorumları
                </Link>
              </li>
              <li>
                <Link href="/basinda" className="hover:text-[#bb9743] transition-colors">
                  Basında Rhapsodos
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[#bb9743] transition-colors">
                  Mitoloji & Sanat Blogu
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-stone-700 hover:text-[#bb9743]/40 text-xs transition-colors">
                  Yönetici Girişi
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="flex flex-col gap-4">
            <h3 className="font-serif text-[#bb9743] uppercase tracking-widest text-sm font-semibold border-b border-[#2c282a] pb-2">
              İletişim
            </h3>
            <ul className="flex flex-col gap-3 text-sm font-light text-[#b5ac98]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#bb9743] shrink-0 mt-0.5" />
                <span className="leading-snug">
                  İsmet Paşa Mah. Yeni Havra Sok. No: 10 Merkez/Çanakkale
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#bb9743] shrink-0" />
                <a href="tel:+905306010639" className="hover:text-[#bb9743] transition-colors">
                  +90 530 601 0639
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#bb9743] shrink-0" />
                <a href="mailto:rhapsodosmozaik@gmail.com" className="hover:text-[#bb9743] transition-colors">
                  rhapsodosmozaik@gmail.com
                </a>
              </li>
            </ul>
          </div>

          {/* Working Hours & Socials */}
          <div className="flex flex-col gap-4">
            <h3 className="font-serif text-[#bb9743] uppercase tracking-widest text-sm font-semibold border-b border-[#2c282a] pb-2">
              Ziyaret Bilgisi
            </h3>
            <p className="text-sm font-light text-[#b5ac98] leading-relaxed">
              Atölyemiz Çanakkale tarihi kent merkezindedir. <br />
              <span className="text-xs text-[#bb9743]/80 font-medium">* Sergi ve atölye ziyaretleri rezervasyona tabidir.</span>
            </p>
            
            {/* Social Media Link Icons */}
            <div className="flex items-center gap-4 mt-2">
              <a
                href="https://www.instagram.com/rhapsodosmozaik/"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full border border-stone-850 hover:border-[#bb9743]/50 flex items-center justify-center text-stone-400 hover:text-[#bb9743] transition-all duration-300 bg-stone-900/40 hover:shadow-[0_0_8px_rgba(187,151,67,0.2)]"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
              <a
                href="https://www.facebook.com/RhapsodosMozaik/"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full border border-stone-850 hover:border-[#bb9743]/50 flex items-center justify-center text-stone-400 hover:text-[#bb9743] transition-all duration-300 bg-stone-900/40 hover:shadow-[0_0_8px_rgba(187,151,67,0.2)]"
                aria-label="Facebook"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a
                href="https://twitter.com/rhapsodosmozaik"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full border border-stone-850 hover:border-[#bb9743]/50 flex items-center justify-center text-stone-400 hover:text-[#bb9743] transition-all duration-300 bg-stone-900/40 hover:shadow-[0_0_8px_rgba(187,151,67,0.2)]"
                aria-label="Twitter"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Footer Bottom copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs text-[#736b5b] font-light">
          <p>© {currentYear} Rhapsodos Mozaik. Tüm Hakları Saklıdır.</p>
          <p className="flex items-center gap-1.5">
            Destanların ve Taşların Evinde Yeniden Tasarlandı
            <span className="text-[#bb9743]">✦</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
