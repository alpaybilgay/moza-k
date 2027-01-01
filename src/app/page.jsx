import React from "react";
import Hero from "../components/home/Hero";
import MosaicGallery from "../components/home/MosaicGallery";
import ExperiencePreview from "../components/home/ExperiencePreview";
import HomeMap from "../components/home/HomeMap";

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
