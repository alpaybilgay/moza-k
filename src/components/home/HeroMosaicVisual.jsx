import React, { useState, useMemo } from "react";

export default function HeroMosaicVisual({ imageUrl }) {
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    queueMicrotask(() => setMounted(true));
  }, []);

  // Generate deterministic tile layout parameters for the dense 18x18 mosaic grid (324 tiles)
  const tiles = useMemo(() => {
    const gridCols = 18;
    const gridRows = 18;
    const tempTiles = [];
    
    // Simple deterministic pseudo-random noise generator
    const getNoise = (c, r) => {
      const x = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453123;
      return x - Math.floor(x);
    };

    // 1. Calculate base parameters, noise, and distance from center for sorting priority
    const centerCol = 8.5; // (18 - 1) / 2
    const centerRow = 8.5;

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const dist = Math.sqrt(Math.pow(c - centerCol, 2) + Math.pow(r - centerRow, 2));
        const noiseVal = getNoise(c, r);
        
        // Priority for sequential staggered arrival: blend center-outward flow with high organic noise
        const priority = dist + noiseVal * 8;

        // Controlled scatter displacements (when not hovered) - subtle shifts
        const rx = (getNoise(c, r * 2) - 0.5) * 16; // -8px to +8px
        const ry = (getNoise(c * 2, r) - 0.5) * 16 - 4; // -12px to +4px (subtle drop)
        const rrot = (getNoise(c * 3, r * 3) - 0.5) * 30; // -15deg to +15deg
        const rscale = 0.8 + getNoise(c * 4, r * 4) * 0.15; // 0.8 to 0.95

        tempTiles.push({
          id: `${r}-${c}`,
          col: c,
          row: r,
          priority,
          randomX: `${rx}px`,
          randomY: `${ry}px`,
          randomRotate: `${rrot}deg`,
          randomScale: rscale,
          delay: 0, // placeholder, will be set below
        });
      }
    }

    // 2. Sort a shallow copy by priority to determine the sequential stagger order
    const sortedTiles = [...tempTiles].sort((a, b) => a.priority - b.priority);

    // 3. Assign delays to the original objects (mutates objects inside tempTiles)
    sortedTiles.forEach((tile, index) => {
      tile.delay = index * 4.5;
    });

    // 4. Return original tempTiles in row-major order so CSS Grid places them correctly!
    return tempTiles;
  }, []);

  const handleMouseEnter = () => {
    // Only animate on desktop and if user doesn't prefer reduced motion
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
    const mediaQuery = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const prefersReducedMotion = mediaQuery ? mediaQuery.matches : false;
    
    if (isDesktop && !prefersReducedMotion) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  return (
    <>


      {/* 💻 Desktop view: right-aligned circular box with grid hover animation */}
      <div className="hidden md:flex absolute right-[6%] lg:right-[8%] xl:right-[10%] top-[45%] -translate-y-1/2 w-[32vw] lg:w-[34vw] xl:w-[36vw] max-w-[34rem] z-20 flex-col items-center select-none">
        <div
          className="relative w-[min(90%,calc(100dvh-16rem))] lg:w-[min(91%,calc(100dvh-16rem))] xl:w-[min(92%,calc(100dvh-16rem))] max-w-[470px] aspect-square rounded-full shadow-[0_15px_40px_rgba(0,0,0,0.6)] overflow-hidden cursor-pointer"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {/* Zoom wrapper: scales base image and tiles together by 1.8x to retain outer blue/gray mosaic stones,
              and translates by (0.5%, -4.1%) to align artwork center (495, 541) with container center */}
          <div 
            className="w-full h-full relative"
            style={{
              transform: "scale(1.8) translate(0.5%, -4.1%)",
              transformOrigin: "center",
            }}
          >
            
            {/* Base Image - Fades opacity on hover to act as a faint guide template */}
            <div 
              className="absolute inset-0 transition-all duration-700 ease-in-out will-change-[opacity]"
              style={{
                backgroundImage: `url('${imageUrl}')`,
                backgroundSize: "100% 100%",
                backgroundPosition: "center",
                opacity: isHovered ? 0.15 : 0.90,
              }}
            />

            {/* 18x18 Grid of Mosaic Tiles - Assembles on hover (only rendered after client-side mount) */}
            {mounted && (
              <div 
                className="absolute inset-0 grid pointer-events-none z-10"
                style={{
                  gridTemplateColumns: "repeat(18, minmax(0, 1fr))",
                  gridTemplateRows: "repeat(18, minmax(0, 1fr))",
                }}
              >
                {tiles.map((tile) => {
                  const style = {
                    backgroundImage: `url('${imageUrl}')`,
                    backgroundSize: "1800% 1800%", // 18x18 tiles grid size mapping
                    backgroundPosition: `${(tile.col * 100) / 17}% ${(tile.row * 100) / 17}%`,
                    transitionProperty: "transform, opacity",
                    transitionDuration: "450ms", // crisp, tactile assembly transition
                    transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)", // easeOutBack snap feel
                    transitionDelay: isHovered ? `${tile.delay}ms` : "0ms", // asymmetric delays (instant disassemble)
                    willChange: isHovered ? "transform, opacity" : "auto",
                    
                    // Scatter outside hover, assemble cleanly inside hover
                    transform: isHovered 
                      ? "translate3d(0, 0, 0) rotate(0deg) scale(1)" 
                      : `translate3d(${tile.randomX}, ${tile.randomY}, 0) rotate(${tile.randomRotate}) scale(${tile.randomScale})`,
                    
                    opacity: isHovered ? 0.95 : 0,
                  };

                  return (
                    <div 
                      key={tile.id} 
                      className="w-full h-full border-[0.5px] border-[#bb9743]/15 transition-all duration-300"
                      style={style}
                    />
                  );
                })}
              </div>
            )}

          </div>
        </div>

        <p className="mt-[clamp(0.625rem,1.5dvh,1.25rem)] max-w-[34rem] text-center font-sans text-[clamp(0.625rem,1.5dvh,0.875rem)] font-light leading-relaxed text-[#d6d0c3] drop-shadow-[0_2px_5px_rgba(0,0,0,0.75)]">
          Sergi ziyaretleri ve atölye çalışmaları, ziyaretçilerin ayırabilecekleri süre ve tercihleri doğrultusunda planlanmakta, bu nedenle önceden <strong className="font-semibold tracking-[0.06em] text-[#dcb35c]">REZERVASYONLA</strong> gerçekleştirilmektedir. Anlayışınız için teşekkür ederiz.
        </p>
      </div>
    </>
  );
}
