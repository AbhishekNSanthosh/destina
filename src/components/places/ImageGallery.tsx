"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { PlaceImage } from "@/types";

interface ImageGalleryProps {
  images: PlaceImage[];
  placeName: string;
}

export function ImageGallery({ images, placeName }: ImageGalleryProps) {
  const [lightbox, setLightbox] = useState<number | null>(null);

  function prev() {
    setLightbox((i) =>
      i !== null ? (i - 1 + images.length) % images.length : null
    );
  }

  function next() {
    setLightbox((i) => (i !== null ? (i + 1) % images.length : null));
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {images.slice(0, 6).map((img, idx) => (
          <button
            key={idx}
            onClick={() => setLightbox(idx)}
            className="relative aspect-video rounded-xl overflow-hidden group"
          >
            <Image
              src={img.url}
              alt={img.caption || `${placeName} ${idx + 1}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 50vw, 33vw"
            />
            {idx === 5 && images.length > 6 && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-semibold text-lg">
                +{images.length - 6} more
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 p-2"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            onClick={prev}
            className="absolute left-4 text-white hover:text-gray-300 p-2"
          >
            <ChevronLeft className="h-8 w-8" />
          </button>
          <div className="relative max-w-4xl w-full aspect-video">
            <Image
              src={images[lightbox]!.url}
              alt={images[lightbox]!.caption || `${placeName} ${lightbox + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
            />
          </div>
          <button
            onClick={next}
            className="absolute right-4 text-white hover:text-gray-300 p-2"
          >
            <ChevronRight className="h-8 w-8" />
          </button>
          <p className="absolute bottom-6 text-white/60 text-sm">
            {lightbox + 1} / {images.length}
            {images[lightbox]!.caption && ` — ${images[lightbox]!.caption}`}
          </p>
        </div>
      )}
    </>
  );
}
