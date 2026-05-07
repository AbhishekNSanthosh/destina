"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1920",
    alt: "India Gate, New Delhi",
  },
  {
    src: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1920",
    alt: "Taj Mahal, Agra",
  },
  {
    src: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1920",
    alt: "Kerala Backwaters",
  },
  {
    src: "https://images.unsplash.com/photo-1548013146-72479768bada?w=1920",
    alt: "Jaisalmer Fort, Rajasthan",
  },
];

export function HeroCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 z-0">
      {IMAGES.map((img, i) => (
        <div
          key={img.src}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          <Image
            src={img.src}
            alt={img.alt}
            fill
            priority={i === 0}
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>
      ))}

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />

      {/* Dot indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {IMAGES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className="transition-all duration-300"
            aria-label={`Go to slide ${i + 1}`}
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                i === current
                  ? "w-6 h-2 bg-white"
                  : "w-2 h-2 bg-white/40 hover:bg-white/70"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
