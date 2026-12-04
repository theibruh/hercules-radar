"use client";

import { useRef, useState } from "react";
import Image from "next/image";

const SLIDES = [
  {
    src: "/about/big.jpg",
    alt: "The H-4 Hercules during construction, its four-row radial engines visible",
    caption:
      "The Hercules during construction. Source: San Diego Air and Space Museum / SDASM Archives, public domain.",
  },
  {
    src: "/about/comparison.webp",
    alt: "Size comparison diagram of the largest aircraft ever built, including the H-4 Hercules",
    caption:
      "The Hercules\u2019 wingspan against other giants of aviation history. \u201CGiant planes comparison\u201D by Clem Tillier, CC BY-SA 2.5.",
  },
  {
    src: "/about/spruceGooseLanding.png",
    alt: "The H-4 Hercules landing off the California coast, November 2, 1947",
    caption:
      "The H-4 Hercules touches back down off the California coast, November 2, 1947. Source: Smithsonian Institution Archives (SIA2012-0951).",
  },
  {
    src: "/about/oregon.jpg",
    alt: "The H-4 Hercules on display at the Evergreen Aviation & Space Museum",
    caption:
      "On permanent display today at the Evergreen Aviation & Space Museum in McMinnville, Oregon. Photo by Clemens Vasters, CC BY 2.0.",
  },
];

export default function SpruceGooseCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollToSlide(index: number) {
    const track = trackRef.current;
    if (!track) return;
    const slideWidth = track.offsetWidth;
    track.scrollTo({ left: index * slideWidth, behavior: "smooth" });
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const slideWidth = track.offsetWidth;
    const newIndex = Math.round(track.scrollLeft / slideWidth);
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  }

  return (
    <div className="my-6">
      <div className="relative rounded-lg overflow-hidden bg-surface-card border border-border-subtle">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SLIDES.map((slide, i) => (
            <div
              key={slide.src}
              className="flex-shrink-0 w-full snap-start relative aspect-[4/3] flex items-center justify-center"
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
          ))}
        </div>

        {activeIndex > 0 && (
          <button
            onClick={() => scrollToSlide(activeIndex - 1)}
            aria-label="Previous image"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-sm"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M8 2L3 6L8 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        {activeIndex < SLIDES.length - 1 && (
          <button
            onClick={() => scrollToSlide(activeIndex + 1)}
            aria-label="Next image"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center backdrop-blur-sm"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M4 2L9 6L4 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex justify-center gap-1.5 mt-3">
        {SLIDES.map((slide, i) => (
          <button
            key={slide.src}
            onClick={() => scrollToSlide(i)}
            aria-label={`Go to image ${i + 1}`}
            className={`h-[3px] rounded-full transition-all ${
              i === activeIndex ? "w-6 bg-accent" : "w-4 bg-border-interactive"
            }`}
          />
        ))}
      </div>

      <p className="font-heading text-text-muted text-[12px] mt-3 leading-relaxed">
        {SLIDES[activeIndex].caption}
      </p>
      <p className="text-center font-heading text-text-muted text-[10px] mt-1">
        {activeIndex + 1} / {SLIDES.length}
      </p>
    </div>
  );
}