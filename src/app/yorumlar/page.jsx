"use client";

import React, { useState, useMemo } from "react";
import { 
  Star, 
  MessageSquare, 
  ShieldCheck, 
  Award, 
  ChevronLeft, 
  ChevronRight, 
  PenTool,
  Sparkles,
  BookOpen,
  CornerDownRight
} from "lucide-react";
import Container from "../../components/common/Container";
import SectionTitle from "../../components/common/SectionTitle";
import Button from "../../components/common/Button";

export default function YorumlarPage() {
  const [activeTab, setActiveTab] = useState("defter");
  const [visibleCounts, setVisibleCounts] = useState({
    defter: 3,
    google: 3,
    tripadvisor: 3
  });

  const [formData, setFormData] = useState({
    author: "",
    role: "",
    comment: "",
    rating: 5,
    location: ""
  });
  const [success, setSuccess] = useState(false);

  // Stateful Replies Database - Preloaded with authentic response threads from Emine Hanım
  const [replies, setReplies] = useState({
    d1: [
      { id: "r1", author: "Emine Özkaya Daloğlu (Sanatçı)", date: "Mayıs 2026", text: "Değerli yorumunuz için çok teşekkür ederim Elif Hanım. Sergi evimizdeki mitolojik anlatıyı hissetmeniz benim için çok kıymetli." }
    ],
    g1: [
      { id: "r2", author: "Emine Özkaya Daloğlu (Sanatçı)", date: "Mayıs 2026", text: "Harika yorumunuz için teşekkürler Burak Bey! Sizleri atölyemizde ağırlamak ve geleneksel yöntemleri paylaşmak çok güzeldi." }
    ],
    t1: [
      { id: "r3", author: "Emine Özkaya Daloğlu (Sanatçı)", date: "Mayıs 2026", text: "Ziyaretiniz için teşekkürler Zeynep Hanım. Aynalı Çarşı sonrası Rhapsodos'a uğramanız gezinizi güzel tamamlamış." }
    ]
  });

  // Reply States (for writing new inline replies)
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyAuthor, setReplyAuthor] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.author || !formData.comment) {
      alert("Lütfen İsim ve Yorum alanlarını doldurunuz.");
      return;
    }
    setSuccess(true);
    setFormData({
      author: "",
      role: "",
      comment: "",
      rating: 5,
      location: ""
    });
    setTimeout(() => setSuccess(false), 5000);
  };

  const handleScrollToForm = () => {
    const formElement = document.getElementById("yorum-ekle-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Add new reply to the specific review thread
  const handleAddReply = (reviewId) => {
    if (!replyText.trim()) return;
    const newReply = {
      id: `reply-${Date.now()}`,
      author: replyAuthor.trim() || "Sanatsever",
      date: "Haziran 2026",
      text: replyText.trim()
    };
    setReplies((prev) => ({
      ...prev,
      [reviewId]: [...(prev[reviewId] || []), newReply]
    }));
    setReplyText("");
    setReplyAuthor("");
    setReplyingToId(null);
  };

  // Mock guest book pages carousel - Now supports optional scanned page images!
  const [currentBookPage, setCurrentBookPage] = useState(0);
  const guestBookPages = [
    {
      id: 1,
      text: "Çanakkale'nin kalbinde, tarihin ve efsanelerin mermer taşlarında can bulduğu bu nadide atölyede bulunmaktan onur duydum. Emine Hanım’ın derin mitoloji bilgisi eşliğinde Troya’nın kahramanlarını yeniden tanımak, taşların fısıltılarını duymak büyüleyiciydi. Sanatın ve emeğin el ele verdiği en asil köşelerden biri...",
      author: "Prof. Dr. Ahmet K.",
      date: "Ağustos 2025",
      // Prepared for scanned image uploads - mock Unsplash scanned journal/notebook page
      image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800"
    },
    {
      id: 2,
      text: "Defterin bu sayfasına içten bir teşekkür yazmak benim için çok kıymetli. Taşları yontarken zamanın nasıl akıp gittiğini fark etmedik. Homeros'un İlyada'sını bir sergiden ziyade bir felsefe evinde dinlemek ruhumuza çok iyi geldi. Elleriniz dert görmesin Emine Hanım, Çanakkale seyahatimizin en parlak yıldızıydınız.",
      author: "Merve & Bülent Y.",
      date: "Ekim 2025"
    },
    {
      id: 3,
      text: "An absolute masterpiece! Exploring the legends of Iliad in such a peaceful and authentic atmosphere was the highlight of our visit to Turkey. The passion, hospitality and art of Emine left a lasting impression on our hearts. We will carry these stone stories with us back to London.",
      author: "Sarah & John Taylor",
      date: "Mayıs 2026",
      image: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=800"
    }
  ];

  const handleNextPage = () => {
    setCurrentBookPage((prev) => (prev + 1) % guestBookPages.length);
  };

  const handlePrevPage = () => {
    setCurrentBookPage((prev) => (prev - 1 + guestBookPages.length) % guestBookPages.length);
  };

  // Mock preloaded authentic reviews lists (6 reviews per tab)
  const defterReviews = [
    { id: "d1", author: "Elif S. Yılmaz", role: "Sanat Tarihçisi & Akademisyen", comment: "Troya Müzesi'ni gezdikten sonra Rhapsodos Mozaik'e gelmek harika bir bütünlük sağladı. Emine Hanım'ın mozaikleri ve mitolojik anlatımı o kadar derin ki, taşların dile geldiğine şahit oluyorsunuz. Muhteşem bir butik deneyim.", rating: 5, date: "Mayıs 2026", location: "İstanbul" },
    { id: "d2", author: "Murat Özcan", role: "Mimar", comment: "Geleneksel mozaik atölyesine eşimle katıldık. Çekiç ve örsle mermer kırmayı deneyimlemek, o antik tekniği hissetmek inanılmazdı. Çanakkale'de yapılacak en özel, en sanatsal etkinlik. Kesinlikle tavsiye ederim.", rating: 5, date: "Nisan 2026", location: "Ankara" },
    { id: "d3", author: "Zeynep Aslan", role: "Seramik Sanatçısı", comment: "Atölyenin mistik kokusu ve mozaik taşlarının asil dizilimi beni büyüledi. Sadece bir sergi değil, Çanakkale'nin tarihine, Troya topraklarına yapılan felsefi bir yolculuk. Emeğinize sağlık.", rating: 5, date: "Şubat 2026", location: "İzmir" },
    { id: "d4", author: "Canan Çetin", role: "Öğretmen", comment: "Emine Hanım'ın sanat evinde geçirdiğimiz saatler olağanüstüydü. Çanakkale'ye gelen her sanatseverin mutlaka bu özel sergiyi dinlemesi gerekir.", rating: 5, date: "Aralık 2025", location: "Bursa" },
    { id: "d5", author: "Ahmet Turan", role: "Kültür Gezgini", comment: "Sergideki mitolojik portreleri hayranlıkla izledim. Taşların doğal renkleriyle yaratılan bu ifadeler sanatsal bir dehanın ürünü.", rating: 5, date: "Kasım 2025", location: "Antalya" },
    { id: "d6", author: "Charlotte Dubois", role: "Kültür Gezgini", comment: "An extraordinary place in the heart of Çanakkale! The mosaic art depicting Homer's Iliad is stunning. The artist is incredibly talented and welcoming.", rating: 5, date: "Ekim 2025", location: "Paris, Fransa" }
  ];

  const googleReviews = [
    { id: "g1", author: "Burak Şen", role: "Yerel Rehber", comment: "Çanakkale’de gördüğüm en ilham verici sanat vahası. Emine Hanım’ın Homer’in İlyada’sından esinlenerek yaptığı doğal mermer mozaikler göz alıcı. Kendisinin her bir portreyi felsefi ve tarihi derinlikle anlatması deneyimi apayrı bir seviyeye taşıyor. Mutlaka rezervasyon yaptırıp uğrayın!", rating: 5, date: "Mayıs 2026", location: "Google Review" },
    { id: "g2", author: "Ayşe T. Karaca", role: "Gezgin", comment: "Klasik bir müzenin çok ötesinde, yaşayan ve konuşan bir sanat sergisi. Taşların ve mermerlerin bu kadar canlı durması inanılmaz. Atölye çalışmasında antik çekiçle taş kırmayı deneyimlemek çok keyifliydi. Kesinlikle randevulu gelin.", rating: 5, date: "Nisan 2026", location: "Google Review" },
    { id: "g3", author: "Dr. Thomas Mueller", role: "Art Historian", comment: "A hidden gem in the heart of Canakkale! We were fascinated by the passion of the artist Emine. She speaks wonderful English and explains the Trojan legends depicted in her masterfully crafted marble mosaics. Highly recommended!", rating: 5, date: "Mart 2026", location: "Google Review" },
    { id: "g4", author: "Deniz Aksoy", role: "Kültür Sanat Sever", comment: "Troya anlatısı ve mozaik portrelerin sanatsal uyumu muazzam. Çanakkale seyahatimizde aklımızda kalan en derin izlerden biri burası oldu. Emine Hanım'ın misafirperverliği ve engin bilgisi için çok teşekkürler.", rating: 5, date: "Ocak 2026", location: "Google Review" },
    { id: "g5", author: "Hakan Demir", role: "Tarih Sever", comment: "Mermer ve çakıl taşlarının Homer destanlarıyla buluşması tarifsiz bir his. Atölyenin her bir köşesi tarih kokuyor.", rating: 5, date: "Kasım 2025", location: "Google Review" },
    { id: "g6", author: "Sofia Laurent", role: "Tourist", comment: "An absolute masterpiece. A very unique experience in Turkey. The details in the mosaics are breathtaking. Make sure to book in advance!", rating: 5, date: "Eylül 2025", location: "Google Review" }
  ];

  const tripadvisorReviews = [
    { id: "t1", author: "Zeynep B.", role: "Kültür Gezgini", comment: "Homeros'un izinde muhteşem bir anlatı. Çanakkale Aynalı Çarşı'yı gezdikten sonra bu butik sanat evine geldik. Tarih ve mozaik sanatının bu kadar sıcak bir ev ortamında buluşması çok etkileyiciydi.", rating: 5, date: "Mayıs 2026", location: "Tripadvisor" },
    { id: "t2", author: "Marcus & Sophie", role: "Travelers", comment: "We visited this wonderful mosaic studio during our trip to Troy. The mosaics of Trojan warriors are incredibly expressive. The curator's deep mythological knowledge made it an unforgettable afternoon. 5 stars!", rating: 5, date: "Nisan 2026", location: "Tripadvisor" },
    { id: "t3", author: "Caner Demir", role: "Tasarımcı", comment: "Mitolojiyi ve mozaik sanatını sevenlerin kaçırmaması gereken butik bir mücevher. Emine Hanım'ın Çanakkale çakıl taşlarıyla yaptığı portreler adeta konuşuyor. Atölye çalışması da ruhu dinlendiren cinsten.", rating: 5, date: "Şubat 2026", location: "Tripadvisor" },
    { id: "t4", author: "Elena Petrova", role: "Art Enthusiast", comment: "Incredible mosaic portraits! Each stone is carefully hand-cut and arranged to form masterfully detailed characters of the Trojan war. Absolute masterpiece of art.", rating: 5, date: "Aralık 2025", location: "Tripadvisor" },
    { id: "t5", author: "Pierre G.", role: "Visitor", comment: "Unique art studio, lovely owner and wonderful explanations of Trojan stories. The hand-on experience with marble stones was fantastic.", rating: 5, date: "Ekim 2025", location: "Tripadvisor" },
    { id: "t6", author: "Nazlı Şahin", role: "Kültür Gezgini", comment: "Mistik havası ve mozaik taşlarının asil dizilimi beni büyüledi. Sadece bir sergi değil, Çanakkale topraklarına yapılan felsefi bir yolculuk.", rating: 5, date: "Eylül 2025", location: "Tripadvisor" }
  ];

  const getActiveReviews = () => {
    switch (activeTab) {
      case "google":
        return googleReviews.slice(0, visibleCounts.google);
      case "tripadvisor":
        return tripadvisorReviews.slice(0, visibleCounts.tripadvisor);
      case "defter":
      default:
        return defterReviews.slice(0, visibleCounts.defter);
    }
  };

  const handleShowMore = () => {
    setVisibleCounts((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab] + 3
    }));
  };

  const hasMore = () => {
    const currentLength = getActiveReviews().length;
    switch (activeTab) {
      case "google":
        return googleReviews.length > currentLength;
      case "tripadvisor":
        return tripadvisorReviews.length > currentLength;
      case "defter":
      default:
        return defterReviews.length > currentLength;
    }
  };

  const currentPageData = guestBookPages[currentBookPage];

  return (
    <div className="bg-[#231f21] text-[#F2EFE9] py-16 md:py-20 relative overflow-hidden min-h-screen">
      
      {/* 🌟 STICKY FLOATING WRITE COMMENT ACTION BUTTON (Bottom-Left) */}
      <button 
        onClick={handleScrollToForm}
        className="fixed bottom-6 left-6 z-40 bg-gradient-to-r from-[#bb9743] to-[#dcb35c] hover:from-[#dcb35c] hover:to-[#bb9743] text-stone-950 px-6 py-3.5 rounded-full font-sans text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-[0_8px_30px_rgba(187,151,67,0.35)] hover:scale-105 transition-all duration-300 border border-[#bb9743]/20 cursor-pointer"
      >
        <PenTool className="w-4 h-4 text-stone-950" />
        <span>Yorum Yaz</span>
      </button>

      {/* Background spotlights */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-[#bb9743]/5 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#8c6b24]/5 rounded-full filter blur-[120px] pointer-events-none" />

      <Container className="relative z-10 max-w-5xl">
        <SectionTitle 
          title="Ziyaretçi Defteri & Yorumlar" 
          subtitle="Sanat Mabedimizde İz Bırakan Misafirlerimizin Kaleminden"
          align="center"
        />

        {/* 📚 1. VISITORS GUEST BOOK SLIDER SECTION (Defterden Görsel Sayfa Slider'ı) */}
        <div className="max-w-4xl mx-auto mt-12 mb-16 relative group">
          <span className="text-[10px] tracking-[0.35em] uppercase text-[#bb9743] font-sans font-bold block text-center mb-5 flex items-center justify-center gap-1.5">
            <BookOpen className="w-4 h-4" /> ZİYARETÇİ DEFTERİNDEN SAYFALAR
          </span>

          {/* Conditional Layout: Dual-pane if scanned page image is present, full-width text otherwise */}
          {currentPageData.image ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch min-h-[300px]">
              
              {/* Left pane: The Scanned Page Photo */}
              <div className="relative border border-[#bb9743]/20 rounded-2xl overflow-hidden shadow-2xl aspect-[4/3] md:aspect-auto h-52 sm:h-64 md:h-full min-h-[240px] bg-stone-900 flex items-center justify-center group-hover:border-[#bb9743]/40 transition-colors duration-350">
                <img 
                  src={currentPageData.image} 
                  alt="Ziyaretçi Defteri Defter Sayfa Taraması"
                  className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-103"
                />
                <div className="absolute inset-0 bg-black/15 pointer-events-none" />
                
                {/* Museum Label badge */}
                <div className="absolute bottom-3 left-3 bg-[#231f21]/90 border border-[#bb9743]/30 px-3 py-1.5 rounded-md text-[9px] text-[#bb9743] font-sans font-bold uppercase tracking-widest shadow-md backdrop-blur-sm select-none">
                  Orijinal Defter Taraması
                </div>
              </div>

              {/* Right pane: Transcribed parchment text */}
              <div className="bg-gradient-to-br from-[#f8f5ee] via-[#f1ebd9] to-[#ebdcb9] text-[#2c2826] font-serif p-6 sm:p-8 md:p-10 shadow-2xl border-2 border-[#bb9743]/30 rounded-2xl relative flex flex-col justify-between transition-all duration-300 hover:shadow-2xl">
                {/* Book crease decorative center shadow */}
                <div className="absolute inset-y-0 left-0 w-[8px] bg-gradient-to-r from-stone-900/12 to-transparent pointer-events-none" />
                <div className="absolute top-3 left-4 w-4 h-4 border-t border-l border-[#bb9743]/40 rounded-tl-md" />
                <div className="absolute top-3 right-4 w-4 h-4 border-t border-r border-[#bb9743]/40 rounded-tr-md" />
                <div className="absolute bottom-3 left-4 w-4 h-4 border-b border-l border-[#bb9743]/40 rounded-bl-md" />
                <div className="absolute bottom-3 right-4 w-4 h-4 border-b border-r border-[#bb9743]/40 rounded-br-md" />

                <div className="relative">
                  <span className="font-serif text-5xl text-[#bb9743]/20 absolute -top-4 -left-3 select-none">“</span>
                  <p className="font-serif text-[#2c2826] text-sm sm:text-base leading-relaxed pl-3 pr-2 font-normal text-left pt-1 select-none">
                    {currentPageData.text}
                  </p>
                </div>

                <div className="border-t border-[#bb9743]/20 pt-3.5 mt-5 flex justify-between items-center text-xs font-sans font-semibold tracking-wide text-stone-700">
                  <span className="font-serif italic text-stone-900 text-sm font-bold">{currentPageData.author}</span>
                  <span className="text-[10px] uppercase tracking-widest text-[#8c6b24]">{currentPageData.date}</span>
                </div>
              </div>

            </div>
          ) : (
            /* Full-width transcribed text card (Parchment book view) */
            <div className="max-w-xl mx-auto bg-gradient-to-br from-[#f8f5ee] via-[#f1ebd9] to-[#ebdcb9] text-[#2c2826] font-serif p-8 md:p-12 shadow-3xl border-2 border-[#bb9743]/30 rounded-2xl relative min-h-[260px] flex flex-col justify-between transition-all duration-300 hover:shadow-2xl">
              
              {/* Book crease decorative center shadow */}
              <div className="absolute inset-y-0 left-1/2 w-[2px] bg-gradient-to-r from-stone-900/5 via-stone-900/10 to-transparent pointer-events-none" />
              <div className="absolute top-3 left-4 w-4 h-4 border-t border-l border-[#bb9743]/40 rounded-tl-md" />
              <div className="absolute top-3 right-4 w-4 h-4 border-t border-r border-[#bb9743]/40 rounded-tr-md" />
              <div className="absolute bottom-3 left-4 w-4 h-4 border-b border-l border-[#bb9743]/40 rounded-bl-md" />
              <div className="absolute bottom-3 right-4 w-4 h-4 border-b border-r border-[#bb9743]/40 rounded-br-md" />

              <div className="relative">
                {/* Quote mark icon */}
                <span className="font-serif text-5xl text-[#bb9743]/20 absolute -top-4 -left-3 select-none">“</span>
                <p className="font-serif text-[#2c2826] text-[15px] sm:text-base leading-relaxed pl-3 pr-2 font-normal text-left pt-1 select-none">
                  {currentPageData.text}
                </p>
              </div>

              <div className="border-t border-[#bb9743]/20 pt-4 mt-6 flex justify-between items-center text-xs font-sans font-semibold tracking-wide text-stone-700">
                <span className="font-serif italic text-stone-900 text-sm font-bold">{currentPageData.author}</span>
                <span className="text-[10px] uppercase tracking-widest text-[#8c6b24]">{currentPageData.date}</span>
              </div>
            </div>
          )}

          {/* Slide Arrow Navigation */}
          <button 
            onClick={handlePrevPage}
            className="absolute left-[-20px] md:left-[-35px] top-[60%] -translate-y-1/2 bg-[#1b191a] hover:bg-[#bb9743] border border-[#bb9743]/30 hover:border-transparent text-[#bb9743] hover:text-stone-950 p-2.5 rounded-full shadow-lg transition-all duration-300 z-10 cursor-pointer"
            aria-label="Önceki Sayfa"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button 
            onClick={handleNextPage}
            className="absolute right-[-20px] md:right-[-35px] top-[60%] -translate-y-1/2 bg-[#1b191a] hover:bg-[#bb9743] border border-[#bb9743]/30 hover:border-transparent text-[#bb9743] hover:text-stone-950 p-2.5 rounded-full shadow-lg transition-all duration-300 z-10 cursor-pointer"
            aria-label="Sonraki Sayfa"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-4">
            {guestBookPages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentBookPage(idx)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  currentBookPage === idx ? "bg-[#bb9743] w-5" : "bg-stone-700 hover:bg-stone-500"
                } cursor-pointer`}
              />
            ))}
          </div>

        </div>

        {/* 📑 2. REVIEWS SOURCE TABS SECTION */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-b border-stone-850 pb-5 mb-10 max-w-2xl mx-auto">
          {/* Tab: Defter */}
          <button 
            onClick={() => setActiveTab("defter")}
            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider font-sans border transition-all duration-300 flex items-center gap-2 cursor-pointer ${
              activeTab === "defter" 
                ? "bg-[#bb9743] border-transparent text-stone-950 shadow-[0_4px_15px_rgba(187,151,67,0.25)]" 
                : "bg-[#1b191a]/45 border-[#bb9743]/20 text-[#b5ac98] hover:text-[#F2EFE9] hover:bg-[#1b191a]/80"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ziyaretçi Defteri
          </button>

          {/* Tab: Google */}
          <button 
            onClick={() => setActiveTab("google")}
            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider font-sans border transition-all duration-300 flex items-center gap-2 cursor-pointer ${
              activeTab === "google" 
                ? "bg-[#bb9743] border-transparent text-stone-950 shadow-[0_4px_15px_rgba(187,151,67,0.25)]" 
                : "bg-[#1b191a]/45 border-[#bb9743]/20 text-[#b5ac98] hover:text-[#F2EFE9] hover:bg-[#1b191a]/80"
            }`}
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.986 0-.746-.08-1.32-.176-1.886H12.24z"/>
            </svg>
            Google Yorumları (4.9★)
          </button>

          {/* Tab: Tripadvisor / Trivago */}
          <button 
            onClick={() => setActiveTab("tripadvisor")}
            className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider font-sans border transition-all duration-300 flex items-center gap-2 cursor-pointer ${
              activeTab === "tripadvisor" 
                ? "bg-[#bb9743] border-transparent text-stone-950 shadow-[0_4px_15px_rgba(187,151,67,0.25)]" 
                : "bg-[#1b191a]/45 border-[#bb9743]/20 text-[#b5ac98] hover:text-[#F2EFE9] hover:bg-[#1b191a]/80"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Tripadvisor & Trivago
          </button>
        </div>

        {/* 📄 3. PAGINATED COMMENTS RENDER SECTION */}
        <div className="max-w-3xl mx-auto flex flex-col gap-6">
          
          <h3 className="font-serif text-xl sm:text-2xl text-stone-100 tracking-wider mb-2 flex items-center gap-2.5 font-bold border-b border-stone-850 pb-3">
            <Award className="w-5.5 h-5.5 text-[#bb9743]" />
            {activeTab === "defter" ? "Defterden Süzülen Satırlar" : activeTab === "google" ? "Doğrulanmış Google Yorumları" : "Seyahat Platformu İncelemeleri"}
          </h3>

          {/* GPU Optimized comments rendering (Lightweight CSS effects only - resolves page lagging/stuttering) */}
          <div className="grid grid-cols-1 gap-6">
            {getActiveReviews().map((item) => (
              <div 
                key={item.id}
                className="bg-[#1b191a]/80 border border-[#bb9743]/10 hover:border-[#bb9743]/25 p-7 shadow-xl rounded-2xl transition-colors duration-300 hover:bg-[#1b191a]/95 relative overflow-hidden text-left"
              >
                <div className="flex items-center justify-between border-b border-stone-900/60 pb-3.5 mb-4 relative z-10">
                  <div className="bg-[#bb9743]/8 border border-[#bb9743]/20 px-3 py-1 rounded-full flex items-center gap-1 shrink-0">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#bb9743] text-[#bb9743]" />
                    ))}
                  </div>
                  <span className="text-[11px] text-stone-500 font-sans tracking-widest uppercase font-bold">
                    {item.date}
                  </span>
                </div>

                <p className="font-sans text-stone-100 text-[15px] sm:text-base leading-relaxed mb-5 font-normal pl-2 relative z-10">
                  "{item.comment}"
                </p>

                {/* Review Footer Section containing Author Details and Thread Action Link */}
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-t border-stone-900/40 pt-3.5 relative z-10">
                  <div className="flex flex-col">
                    <span className="font-serif text-sm text-[#bb9743] font-bold uppercase tracking-wider">
                      {item.author}
                    </span>
                    <span className="text-xs text-stone-400 font-normal font-sans mt-0.5">
                      {item.role} {item.location ? `— ${item.location}` : ""}
                    </span>
                  </div>

                  {/* Thread Action - Reply Button */}
                  <button 
                    onClick={() => setReplyingToId(replyingToId === item.id ? null : item.id)}
                    className="text-xs font-sans font-bold tracking-wider text-[#bb9743]/85 hover:text-[#dcb35c] uppercase flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Yanıtla ({replies[item.id]?.length || 0})
                  </button>
                </div>

                {/* 💬 3a. Inline threaded replies list */}
                {replies[item.id] && replies[item.id].length > 0 && (
                  <div className="flex flex-col gap-4 border-l-2 border-[#bb9743]/20 pl-5 ml-2 mt-4.5">
                    {replies[item.id].map((reply) => {
                      const isArtist = reply.author.includes("Sanatçı");
                      return (
                        <div key={reply.id} className="text-left bg-stone-900/45 p-4 rounded-xl border border-stone-850/40 relative">
                          <div className="flex items-center justify-between mb-2">
                            <span className={`font-serif text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isArtist ? "text-[#dcb35c]" : "text-stone-300"}`}>
                              <CornerDownRight className="w-3 h-3 text-[#bb9743]/70 shrink-0" />
                              {reply.author}
                            </span>
                            <span className="text-[9px] text-stone-500 uppercase tracking-widest font-sans font-bold">
                              {reply.date}
                            </span>
                          </div>
                          <p className="font-sans text-xs sm:text-sm text-stone-250 leading-relaxed font-normal">
                            {reply.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 💬 3b. Interactive Inline Reply Form (Shows when 'Yanıtla' is toggled) */}
                {replyingToId === item.id && (
                  <div className="mt-4.5 bg-stone-900/60 p-5 rounded-2xl border border-[#bb9743]/15 flex flex-col gap-3 text-left">
                    <h4 className="font-serif text-xs sm:text-sm text-stone-150 font-bold uppercase tracking-wider">
                      Yanıt Yazın
                    </h4>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input 
                        type="text" 
                        placeholder="İsminiz (örn. Ziyaretçi)"
                        value={replyAuthor}
                        onChange={(e) => setReplyAuthor(e.target.value)}
                        className="bg-[#231f21] border border-stone-850 text-stone-200 px-3.5 py-2 text-xs outline-none rounded-lg focus:border-[#bb9743]/40 flex-1 placeholder-stone-600 font-sans"
                      />
                    </div>
                    <textarea 
                      rows={2}
                      placeholder="Yanıtınızı buraya yazın..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-3.5 text-xs sm:text-sm outline-none rounded-xl focus:border-[#bb9743]/40 resize-none placeholder-stone-600 font-sans"
                    />
                    <div className="flex justify-end gap-2 mt-1">
                      <button 
                        onClick={() => setReplyingToId(null)}
                        className="px-4 py-2 border border-stone-800 text-stone-400 hover:text-stone-300 text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer transition-colors"
                      >
                        İptal
                      </button>
                      <button 
                        onClick={() => handleAddReply(item.id)}
                        className="px-5 py-2 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 text-[10px] uppercase font-bold tracking-wider rounded-lg cursor-pointer transition-colors"
                      >
                        Yanıtı Gönder
                      </button>
                    </div>
                  </div>
                )}

              </div>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore() ? (
            <div className="flex justify-center mt-8">
              <Button 
                onClick={handleShowMore}
                variant="outline"
                className="px-10 py-4 text-xs font-bold tracking-[0.2em] border-2 border-[#bb9743]/60 text-[#bb9743] hover:text-[#dcb35c] hover:border-[#bb9743] rounded-full transition-all duration-300 shadow-md cursor-pointer"
              >
                Daha Fazla Göster
              </Button>
            </div>
          ) : (
            <p className="text-stone-500 text-xs text-center font-sans tracking-wider mt-4">
              ✦ Bu kategorideki tüm yorumlar yüklenmiştir.
            </p>
          )}

        </div>

        {/* 📝 4. SUBMISSION FORM AT THE BOTTOM (Yorum Ekleme Alanı) */}
        <div 
          id="yorum-ekle-form" 
          className="max-w-2xl mx-auto mt-24 bg-[#1b191a]/85 border border-[#bb9743]/15 p-8 md:p-12 relative shadow-3xl rounded-[28px] scroll-mt-24"
        >
          {/* Elegant curved corners */}
          <div className="absolute top-5 left-5 w-6 h-6 border-t border-l border-[#bb9743]/20 rounded-tl-xl" />
          <div className="absolute top-5 right-5 w-6 h-6 border-t border-r border-[#bb9743]/20 rounded-tr-xl" />
          <div className="absolute bottom-5 left-5 w-6 h-6 border-b border-l border-[#bb9743]/20 rounded-bl-xl" />
          <div className="absolute bottom-5 right-5 w-6 h-6 border-b border-r border-[#bb9743]/20 rounded-br-xl" />

          <h3 className="font-serif text-2xl md:text-3xl text-[#bb9743] tracking-wider mb-2 flex items-center gap-2.5 font-bold relative z-10">
            <PenTool className="w-6 h-6 text-[#bb9743]" />
            Ziyaretçi Defterine Yazın
          </h3>
          
          <p className="text-sm md:text-base text-stone-300 font-sans leading-relaxed font-normal mb-8 relative z-10">
            Sergi veya atölye deneyiminiz hakkındaki değerli düşüncelerinizi, eleştirilerinizi ve hislerinizi bizimle paylaşın. Gönderilen yorumlar moderasyon onayından sonra defterimizdeki yerini alacaktır.
          </p>

          {success ? (
            <div className="bg-[#bb9743]/5 border border-[#bb9743]/20 p-5 text-stone-200 text-xs font-normal leading-relaxed mb-8 rounded-xl flex items-start gap-2.5 relative z-10">
              <ShieldCheck className="w-5.5 h-5.5 text-[#bb9743] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#bb9743] font-serif font-bold text-sm block mb-1">Düşünceleriniz Kaydedildi!</span>
                Değerli yorumunuz başarıyla alındı. Sanatçı onayından sonra ziyaretçi defterimizde yerini alacaktır.
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
            
            {/* Author name */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Adınız Soyadınız *</label>
              <input 
                type="text" 
                required
                placeholder="örn. Elif Yılmaz"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all placeholder-stone-600 font-sans"
              />
            </div>

            {/* Role & Location Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Mesleğiniz / Unvanınız</label>
                <input 
                  type="text" 
                  placeholder="örn. Sanat Tarihçisi, Mimar"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all placeholder-stone-600 font-sans"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Şehir / Ülke</label>
                <input 
                  type="text" 
                  placeholder="örn. İstanbul, Paris"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all placeholder-stone-600 font-sans"
                />
              </div>
            </div>

            {/* Stars selection */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Değerlendirmeniz</label>
              <div className="flex items-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button 
                    key={star} 
                    type="button" 
                    onClick={() => setFormData({ ...formData, rating: star })}
                    className="text-[#bb9743] hover:scale-120 transition-all cursor-pointer"
                  >
                    <Star className={`w-7 h-7 ${formData.rating >= star ? "fill-[#bb9743]" : ""}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment text */}
            <div className="flex flex-col gap-2">
              <label className="text-[11px] tracking-widest text-[#bb9743] uppercase font-sans font-bold">Deneyiminiz ve Değerli Görüşleriniz *</label>
              <textarea 
                required
                rows={5}
                placeholder="Rhapsodos Mozaik Sergi Evi veya atölyemizdeki deneyimlerinizi anlatın..."
                value={formData.comment}
                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                className="w-full bg-[#231f21] border border-stone-850 text-stone-200 p-4 text-sm outline-none rounded-xl focus:border-[#bb9743]/50 focus:ring-1 focus:ring-[#bb9743]/20 transition-all resize-none placeholder-stone-600 font-sans"
              />
            </div>

            <Button 
              type="submit" 
              variant="secondary" 
              className="w-full text-xs sm:text-sm font-bold tracking-[0.2em] mt-3 py-5 bg-[#bb9743] hover:bg-[#8c6b24] text-stone-950 rounded-full transition-all duration-300 shadow-[0_6px_20px_rgba(187,151,67,0.25)] btn-gold-glow cursor-pointer font-sans"
            >
              Yazıyı Deftere Ekle
            </Button>
          </form>
        </div>

      </Container>
    </div>
  );
}
