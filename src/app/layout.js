import { Abhaya_Libre, Open_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import WhatsAppButton from "../components/common/WhatsAppButton";
import PageTracker from "../components/common/PageTracker";

const abhaya = Abhaya_Libre({
  weight: ["400", "600", "700"],
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const openSans = Open_Sans({
  weight: ["300", "400", "600", "700"],
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://127.0.0.1:8787"),
  alternates: {canonical: "./"},
  title: "Rhapsodos Mozaik | Çanakkale Antik Troya Mozaik Sanatı",
  description: "Çanakkale’de bulunan Rhapsodos Mozaik Atölyesi, Troya efsanelerinin destanlar ve tragedyaların izinde mozaik portrelerle anlatıldığı eşsiz bir sanat atölyesidir.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="tr"
      className={`${abhaya.variable} ${openSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[#231f21] text-[#F2EFE9] selection:bg-[#bb9743]/30 selection:text-[#ded5be]">
        <Navbar />
        <main className="flex-1 flex flex-col pt-[72px] md:pt-[80px]">
          {children}
        </main>
        <Footer />
        
        {/* 🌟 Global Premium WhatsApp Sticky Button */}
        <WhatsAppButton />

        {/* 📈 Dynamic Visitor Page Tracker */}
        <PageTracker />
      </body>
    </html>
  );
}
