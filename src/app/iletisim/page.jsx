"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, ShieldCheck } from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";

export default function IletisimPage() {
  const [formData, setFormData] = useState({
    email: "",
    subject: "",
    message: ""
  });
  
  const [sent, setSent] = useState(false);
  const [isMapActive, setIsMapActive] = useState(false);


  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.email || !formData.message) {
      alert("Lütfen e-posta ve mesaj alanlarını doldurunuz.");
      return;
    }
    
    // Construct the mailto link parameters
    const emailTo = "rhapsodosmozaik@gmail.com";
    const subject = encodeURIComponent(formData.subject || "Rhapsodos Mozaik İletişim");
    const body = encodeURIComponent(`Gönderen: ${formData.email}\n\nMesaj:\n${formData.message}`);
    
    // Redirect to the mailto link to open their email app
    window.location.href = `mailto:${emailTo}?subject=${subject}&body=${body}`;
    
    setSent(true);
    setFormData({ email: "", subject: "", message: "" });
    setTimeout(() => setSent(false), 8000);
  };

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-16 md:py-20 relative overflow-hidden">
      
      {/* Background Decorative Gold Ambient Glows - Optimized using CSS radial-gradient (Eliminates CPU/GPU blur calculations) */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container className="relative z-10">
        <SectionTitle 
          title="İletişim & Konum" 
          subtitle="Bizimle İletişime Geçin"
          align="center"
        />

        {/* Restructured Grid: Contact Info on Left, Google Maps on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-20 max-w-6xl mx-auto mt-14 items-center">
          
          {/* Info Details Section (cols-5) */}
          <div className="lg:col-span-5 flex flex-col gap-8 w-full">
            <div className="flex flex-col gap-3 text-left">
              <h3 className="font-serif text-2xl sm:text-3xl text-[#bb9743] tracking-wider font-bold">Atölye & Sergi Evi</h3>
              <p className="text-stone-200 text-base leading-relaxed font-normal">
                Çanakkale&apos;nin tarihi kent merkezinde yer almaktayız. Sergi gezilerimiz ve atölye çalışmalarımız randevu sistemiyle yapıldığından, gelmeden önce rezervasyon yaptırmanızı rica ederiz.
              </p>
            </div>

            <ul className="flex flex-col gap-5 text-base font-normal">
              <li className="flex gap-4 items-start text-left">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <MapPin className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-0.5">Adres</h4>
                  <span className="text-stone-200 leading-relaxed block">
                    Kemalpaşa Mah. Yeni Havra Sok. No: 10 Merkez/Çanakkale
                  </span>
                </div>
              </li>

              <li className="flex gap-4 items-start text-left">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <Phone className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-0.5">Telefon</h4>
                  <a href="tel:+905306010639" className="text-stone-200 hover:text-[#dcb35c] transition-colors leading-relaxed font-bold block">
                    +90 530 601 0639
                  </a>
                </div>
              </li>

              <li className="flex gap-4 items-start text-left">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <Mail className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-0.5">E-Posta</h4>
                  <a href="mailto:rhapsodosmozaik@gmail.com" className="text-stone-200 hover:text-[#dcb35c] transition-colors leading-relaxed font-medium block">
                    rhapsodosmozaik@gmail.com
                  </a>
                </div>
              </li>

              <li className="flex gap-4 items-start text-left">
                <div className="w-12 h-12 rounded-2xl border border-[#bb9743]/30 flex items-center justify-center shrink-0 text-[#bb9743] bg-[#bb9743]/5">
                  <Clock className="w-5 h-5 text-[#bb9743]" />
                </div>
                <div>
                  <h4 className="font-serif text-[#bb9743] uppercase tracking-widest text-xs sm:text-sm font-bold mb-0.5">Ziyaret Saatleri</h4>
                  <span className="text-stone-200 leading-relaxed block">
                    Salı - Pazar: 10:00 - 19:00
                  </span>
                  <span className="text-xs text-[#bb9743] font-bold mt-1 block">
                    * Sergi gezisi ve atölye randevuları rezervasyona tabidir.
                  </span>
                </div>
              </li>
            </ul>

            {/* Quick WhatsApp Action Button - Primary Contact Method */}
            <div className="w-full">
              <a 
                href="https://wa.me/905306010639?text=Merhaba,%20rezervasyon%20veya%20bilgi%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold tracking-[0.2em] uppercase rounded-full shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer btn-emerald-glow"
              >
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                WhatsApp Destek Hattı
              </a>
            </div>
          </div>

          {/* Interactive Google Map Section (cols-7) - Highlighted location */}
          <div 
            className="lg:col-span-7 w-full h-[380px] sm:h-[450px] lg:h-[500px] rounded-[28px] border border-[#bb9743]/15 overflow-hidden shadow-2xl relative bg-stone-900"
            onMouseLeave={() => setIsMapActive(false)}
          >
            {/* Real Interactive Google Maps Embed */}
            <iframe 
              src="https://maps.google.com/maps?q=Rhapsodos%20Mozaik%20%C3%87anakkale&t=&z=17&ie=UTF8&iwloc=&output=embed" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen="" 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className={`w-full h-full transition-all duration-300 ${isMapActive ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-80"}`}
            />
            {/* Interactive Map Overlay to prevent scroll trapping */}
            {!isMapActive && (
              <div 
                onClick={() => setIsMapActive(true)}
                className="absolute inset-0 bg-[#121011]/60 backdrop-blur-[2px] hover:bg-[#121011]/50 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-300 z-10"
              >
                <div className="bg-[#bb9743] hover:bg-[#dcb35c] text-stone-950 px-6 py-3 rounded-full text-xs font-bold font-sans uppercase tracking-[0.15em] transition-all duration-300 shadow-lg">
                  Haritada Keşfet
                </div>
                <p className="text-[11px] text-stone-400 font-sans tracking-wide">Gezinmek ve yakınlaştırmak için dokunun / tıklayın</p>
              </div>
            )}
            {/* Direct Directions Button Overlay */}
            <a 
              href="https://maps.google.com/?q=Rhapsodos%20Mozaik%20%C3%87anakkale" 
              target="_blank" 
              rel="noreferrer"
              className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-2 text-xs text-[#bb9743] hover:text-[#dcb35c] font-sans tracking-wider uppercase font-bold border border-[#bb9743] px-6 py-2.5 bg-[#231f21]/90 rounded-full transition-all duration-300 shadow-md backdrop-blur-sm pointer-events-auto"
            >
              Google Haritalarda Aç
            </a>
          </div>

        </div>

        {/* Compact, Optional E-Mail Form (Placed at the bottom) */}
        <div className="max-w-2xl mx-auto mt-24 bg-[#1b191a] border border-[#bb9743]/12 p-6 md:p-8 rounded-[24px] shadow-xl relative w-full text-left">
          
          {/* Decorative Corner Ornaments */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t border-l border-[#bb9743]/15 pointer-events-none rounded-tl-md" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t border-r border-[#bb9743]/15 pointer-events-none rounded-tr-md" />

          <h3 className="font-serif text-xl sm:text-2xl text-stone-150 border-b border-stone-850 pb-3 mb-5 font-bold">
            E-Posta Gönderin
          </h3>

          <p className="text-stone-300 text-sm mb-6 leading-relaxed font-normal">
            Bize doğrudan e-posta göndermek isterseniz aşağıdaki formu doldurabilirsiniz. Formu gönderdiğinizde mail uygulamanız otomatik olarak açılacaktır.
          </p>

          {sent ? (
            <div className="bg-[#bb9743]/5 border border-[#bb9743]/20 p-4 text-stone-200 text-xs font-normal leading-relaxed mb-6 rounded-xl flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#bb9743] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#bb9743] font-serif font-bold text-sm block mb-0.5">E-Posta Hazırlandı!</span>
                Mesajınız e-posta uygulamanıza aktarıldı. Gönderim işlemini oradan tamamlayabilirsiniz.
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 relative z-10">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">E-Posta Adresiniz *</label>
              <input 
                type="email" 
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="örn. alpay@email.com"
                className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-3.5 text-sm sm:text-base outline-none rounded-xl focus:border-[#bb9743]/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Konu</label>
              <input 
                type="text" 
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="örn. Sergi Rezervasyonu"
                className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-3.5 text-sm sm:text-base outline-none rounded-xl focus:border-[#bb9743]/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Mesajınız *</label>
              <textarea 
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Mesajınızı buraya yazın..."
                className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-3.5 text-sm sm:text-base outline-none rounded-xl focus:border-[#bb9743]/50 transition-colors resize-none"
              />
            </div>

            <Button 
              type="submit" 
              variant="secondary" 
              className="w-full text-xs font-bold tracking-[0.2em] mt-2 py-4 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 shadow-md cursor-pointer flex items-center justify-center gap-2 group"
            >
              <Send className="w-3.5 h-3.5 text-stone-950 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              E-Posta Uygulamasında Aç
            </Button>
          </form>
        </div>

      </Container>
    </div>
  );
}
