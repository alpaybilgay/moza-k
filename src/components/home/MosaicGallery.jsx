import React, { useEffect, useRef, useState } from "react";
import Container from "../common/Container";
import SectionTitle from "../common/SectionTitle";

export default function MosaicGallery() {
  const [images, setImages] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const grid = useRef(null);
  const loaded = images?.length > 0;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/home-gallery", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Gallery unavailable");
        const data = await response.json();
        setImages(Array.isArray(data.images) ? data.images : []);
      })
      .catch(() => {
        if (!controller.signal.aborted) setImages([]);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!loaded || revealed) return;
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setRevealed(true);
      observer.disconnect();
    }, { threshold: 0.18 });
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, [loaded, revealed]);

  if (images?.length === 0) return null;

  return (
    <section aria-label="Mekândan İzler" className="bg-[#231f21] pt-16 pb-2 md:pt-24">
      <Container className="max-w-6xl">
        <SectionTitle title="Mekândan İzler" />
        <div
          ref={grid}
          className="home-mosaic"
          data-count={images?.length ?? 4}
          data-revealed={revealed}
          aria-busy={images === null}
        >
          {(images || Array(4).fill(null)).map((image, index) => (
            <div key={image?.url || index} className="home-mosaic-slot">
              {image && (
                <div className="home-mosaic-piece">
                  <img src={image.url} alt={image.alt} loading="lazy" decoding="async" />
                </div>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
