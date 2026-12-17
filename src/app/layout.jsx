import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import WhatsAppButton from "../components/common/WhatsAppButton";
import PageTracker from "../components/common/PageTracker";

export const metadata = {
  title: "Rhapsodos Mozaik | Çanakkale Antik Troya Mozaik Sanatı",
  description:
    "Çanakkale’de bulunan Rhapsodos Mozaik Atölyesi, Troya efsanelerinin destanlar ve tragedyaların izinde mozaik portrelerle anlatıldığı eşsiz bir sanat atölyesidir.",
};

export default function RootLayout({ children, workshopTitle }) {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col pt-[72px] md:pt-[80px]">
        {children}
      </main>
      <Footer />

      {/* 🌟 Global Premium WhatsApp Sticky Button */}
      <WhatsAppButton workshopTitle={workshopTitle} />

      {/* 📈 Dynamic Visitor Page Tracker */}
      <PageTracker />
    </>
  );
}
