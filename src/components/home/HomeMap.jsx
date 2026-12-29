import React from "react";
import LocationMap from "../common/LocationMap";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";

export default function HomeMap() {
  return (
    <section className="bg-[#231f21] text-[#F2EFE9] py-24 relative overflow-hidden border-t border-[#bb9743]/10">
      {/* Background Decorative Gold Ambient Glows */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(187,151,67,0.06)_0%,transparent_70%)]" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(140,107,36,0.06)_0%,transparent_70%)]" />

      <Container>
        <SectionTitle 
          title="Konum ve Ulaşım" 
          subtitle="Tarihi Çanakkale Sokaklarındayız"
          align="center"
        />

        <LocationMap className="max-w-4xl mx-auto mt-14" />
      </Container>
    </section>
  );
}
