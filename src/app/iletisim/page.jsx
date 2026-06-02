"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, ShieldCheck } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";

export default function IletisimPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert("Lütfen zorunlu alanları doldurunuz.");
      return;
    }
    setSent(true);
    setFormData({ name: "", email: "", subject: "", message: "" });
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-20 md:py-28 relative overflow-hidden">
      
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[#bb9743]/5 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#8c6b24]/5 rounded-full filter blur-[120px] pointer-events-none" />

      <Container className="relative z-10">
        <SectionTitle 
          title="İletişim & Konum" 
          subtitle="Bizimle İletişime Geçin"
          align="center"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 max-w-6xl mx-auto mt-14 items-start">
          
          {/* Info Details Section - Rounded panel, enlarged font */}
          <div className="lg:col-span-5 flex flex-col gap-8 w-full">
            <div className="flex flex-col gap-4">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#bb9743] tracking-wider font-bold">Atölye & Sergi Evi</h3>
              <p className="text-[#b5ac98] text-base sm:text-lg leading-relaxed font-light">
                Çanakkale'nin tarihi kent merkezinde yer almaktayız. Yahudi Mahallesi mevkiindeki Yeni Havra Sokak'ta bulunan atölyemize gelerek mozaikleri yakından inceleyebilir, Emine Hanım ile kahve eşliğinde sanat söyleşileri yapabilirsiniz.
              </p>
            </div>

            <ul className="flex flex-col gap-6 text-base font-light">
              <li className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <MapPin className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-1">Adres</h4>
                  <span className="text-[#b5ac98] leading-relaxed">
                    İsmet Paşa Mah. Yeni Havra Sok. No: 10 Merkez/Çanakkale
                  </span>
                </div>
              </li>

              <li className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <Phone className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-1">Telefon</h4>
                  <a href="tel:+905306010639" className="text-[#b5ac98] hover:text-[#dcb35c] transition-colors leading-relaxed font-bold">
                    +90 530 601 0639
                  </a>
                </div>
              </li>

              <li className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <Mail className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-1">E-Posta</h4>
                  <a href="mailto:rhapsodosmozaik@gmail.com" className="text-[#b5ac98] hover:text-[#dcb35c] transition-colors leading-relaxed font-medium">
                    rhapsodosmozaik@gmail.com
                  </a>
                </div>
              </li>

              <li className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <Clock className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-1">Ziyaret Saatleri</h4>
                  <span className="text-[#b5ac98] leading-relaxed block">
                    Salı - Pazar: 10:00 - 19:00
                  </span>
                  <span className="text-sm text-[#bb9743]/90 font-bold mt-1.5 block">
                    * Sergi gezileri ve atölye çalışmaları rezervasyona tabidir.
                  </span>
                </div>
              </li>
            </ul>
          </div>

          {/* Interactive contact form - Rounded-[24px] */}
          <div className="lg:col-span-7 bg-[#1b191a] border border-[#bb9743]/15 p-8 md:p-12 relative shadow-2xl rounded-[24px] w-full">
            
            {/* Curved corners highlights */}
            <div className="absolute top-4 left-4 w-5 h-5 border-t border-l border-[#bb9743]/20 rounded-tl-xl" />
            <div className="absolute top-4 right-4 w-5 h-5 border-t border-r border-[#bb9743]/20 rounded-tr-xl" />
            <div className="absolute bottom-4 left-4 w-5 h-5 border-b border-l border-[#bb9743]/20 rounded-bl-xl" />
            <div className="absolute bottom-4 right-4 w-5 h-5 border-b border-r border-[#bb9743]/20 rounded-br-xl" />

            <h3 className="font-serif text-2xl sm:text-3xl text-stone-150 border-b border-stone-850 pb-4 mb-6 font-bold">
              İletişim Formu
            </h3>

            {sent ? (
              <div className="bg-[#bb9743]/5 border border-[#bb9743]/20 p-5 text-stone-200 text-xs font-light leading-relaxed mb-6 rounded-xl flex items-start gap-2.5">
                <ShieldCheck className="w-5.5 h-5.5 text-[#bb9743] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[#bb9743] font-serif font-bold text-sm block mb-1">Mesajınız Alındı!</span>
                  Bizimle iletişime geçtiğiniz için teşekkür ederiz. En geç 24 saat içinde yanıt vereceğiz.
                </div>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-[11px] sm:text-xs tracking-widest text-[#bb9743] uppercase font-sans font-bold">Adınız Soyadınız *</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="örn. Alpay Çelik"
                    className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm sm:text-base outline-none rounded-xl focus:border-[#bb9743]/50 transition-colors"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[11px] sm:text-xs tracking-widest text-[#bb9743] uppercase font-sans font-bold">E-Posta Adresiniz *</label>
                  <input 
                    type="email" 
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="örn. alpay@email.com"
                    className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm sm:text-base outline-none rounded-xl focus:border-[#bb9743]/50 transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[11px] sm:text-xs tracking-widest text-[#bb9743] uppercase font-sans font-bold">Konu</label>
                <input 
                  type="text" 
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="örn. Atölye Fiyatları, Sergi Ziyareti"
                  className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm sm:text-base outline-none rounded-xl focus:border-[#bb9743]/50 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[11px] sm:text-xs tracking-widest text-[#bb9743] uppercase font-sans font-bold">Mesajınız *</label>
                <textarea 
                  rows={5}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Mesajınızı buraya yazın..."
                  className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm sm:text-base outline-none rounded-xl focus:border-[#bb9743]/50 transition-colors resize-none"
                />
              </div>

              <Button 
                type="submit" 
                variant="secondary" 
                className="w-full text-xs sm:text-sm font-bold tracking-[0.2em] mt-3 py-4.5 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 shadow-[0_6px_20px_rgba(187,151,67,0.25)] btn-gold-glow cursor-pointer flex items-center justify-center gap-2 group"
              >
                <Send className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-stone-950" />
                Mesaj Gönder
              </Button>
            </form>
          </div>

        </div>

        {/* Custom Mock Map Section */}
        <div className="max-w-6xl mx-auto mt-16 border border-[#bb9743]/15 overflow-hidden shadow-2xl rounded-[32px] relative">
          <div className="h-96 w-full relative bg-stone-950 flex items-center justify-center text-center px-6">
            <div 
              className="absolute inset-0 z-0 bg-cover bg-center opacity-30 filter grayscale hover:opacity-40 transition-all duration-500"
              style={{
                backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=1200')`
              }}
            />
            
            <div className="relative z-10 flex flex-col items-center gap-3">
              <span className="w-14 h-14 rounded-full border-2 border-[#bb9743] bg-[#231f21] text-[#bb9743] flex items-center justify-center font-serif text-xl shadow-lg">
                ✦
              </span>
              <h3 className="font-serif text-2xl text-stone-100 font-bold">Yeni Havra Sokak No: 10, Çanakkale</h3>
              <p className="text-[#b5ac98] text-base font-light max-w-md leading-relaxed mb-4">
                Tarihi kent merkezinde, Saat Kulesi'ne yürüme mesafesinde, Yahudi Mahallesi Yeni Havra Sokak mevkiinde.
              </p>
              <a 
                href="https://maps.google.com" 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#bb9743] hover:text-[#dcb35c] font-sans tracking-wider uppercase font-bold border-2 border-[#bb9743] px-8 py-3 bg-[#231f21]/90 rounded-full transition-all duration-300 shadow-md cursor-pointer"
              >
                Google Haritalarda Aç
              </a>
            </div>
          </div>
        </div>

      </Container>
    </div>
  );
}
