import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import WhatsAppButton from "../components/common/WhatsAppButton";
import PageTracker from "../components/common/PageTracker";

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
