import Link from "next/link";
import Image from "next/image";
import { Star, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { IPlace } from "@/types";

interface PlaceCardProps {
  place: IPlace;
  className?: string;
}

const categoryLabels: Record<string, string> = {
  heritage: "Heritage",
  nature: "Nature",
  adventure: "Adventure",
  religious: "Religious",
  beach: "Beach",
  hill_station: "Hill Station",
  wildlife: "Wildlife",
  urban: "Urban",
  cultural: "Cultural",
};

export function PlaceCard({ place, className }: PlaceCardProps) {
  return (
    <Link
      href={`/places/${place._id}`}
      className={cn(
        "border border-gray-200 rounded-lg group hover:border-primary-300 transition-colors duration-200 flex flex-col overflow-hidden bg-white",
        className
      )}
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden rounded-t-lg">
        <Image
          src={place.coverImage}
          alt={place.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute top-3 left-3">
          <Badge variant="primary">{categoryLabels[place.category] ?? place.category}</Badge>
        </div>
        {place.entryFee === 0 && (
          <div className="absolute top-3 right-3">
            <Badge variant="success">Free Entry</Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-gray-900 text-lg leading-tight line-clamp-1 group-hover:text-primary-600 transition">
            {place.name}
          </h3>
          {place.rating > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold text-gray-700">
                {place.rating.toFixed(1)}
              </span>
              <span className="text-xs text-gray-400">({place.reviewCount})</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 text-sm text-gray-500 mb-3">
          <MapPin className="h-3.5 w-3.5" />
          <span>
            {place.district}, {place.state}
          </span>
        </div>

        <p className="text-sm text-gray-600 line-clamp-2 flex-1">
          {place.shortDescription}
        </p>

        {place.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {place.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs bg-gray-100 text-gray-600 rounded px-2 py-0.5"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
