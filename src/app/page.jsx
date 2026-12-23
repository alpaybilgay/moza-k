import React from "react";
import Hero from "../components/home/Hero";
import MosaicGallery from "../components/home/MosaicGallery";
import ExperiencePreview from "../components/home/ExperiencePreview";
import HomeMap from "../components/home/HomeMap";

export const metadata = {
  title: "Rhapsodos Mozaik | Çanakkale Troya Kültür & Sanat Deneyimi",
  description: "Emine Özkaya Daloğlu küratörlüğünde Çanakkale tarihi merkezinde butik mozaik sergisi anlatıları, uygulamalı atölyeler ve Troya mitolojisi esintileri.",
  openGraph: {
    title: "Rhapsodos Mozaik | Çanakkale",
    description: "Çanakkale’de Troya efsanelerini doğal taşlarla mozaikleştiriyoruz. Sergi ve atölye rezervasyonunuzu hemen yapın.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5",
        width: 1200,
        height: 630,
        alt: "Rhapsodos Mozaik Sergi Ev",
      }
    ],
    locale: "tr_TR",
    type: "website",
  }
};

export default function Home() {
  return (
    <div className="flex flex-col w-full bg-[#231f21] overflow-hidden">
      {/* 1. Hero Section */}
      <Hero />
      <MosaicGallery />

      {/* 2. Deneyim Kısa Özeti (Etkinlikler) */}
      <ExperiencePreview />

      {/* 3. Konum & Harita */}
      <HomeMap />
    </div>
  );
}
