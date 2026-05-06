import { Search, Star, MapPin } from "lucide-react";

const SAMPLE_HOTELS = [
  {
    id: "1",
    name: "The Oberoi Udaivilas",
    location: "Udaipur, Rajasthan",
    stars: 5,
    pricePerNight: 45000,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
    amenities: ["Pool", "Spa", "WiFi", "Restaurant"],
  },
  {
    id: "2",
    name: "Taj Lake Palace",
    location: "Udaipur, Rajasthan",
    stars: 5,
    pricePerNight: 38000,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800",
    amenities: ["Lake View", "Spa", "WiFi", "Pool"],
  },
  {
    id: "3",
    name: "Evolve Back Coorg",
    location: "Coorg, Karnataka",
    stars: 5,
    pricePerNight: 28000,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
    amenities: ["Nature View", "Spa", "WiFi", "Restaurant"],
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
}

export default function HotelsPage() {
  return (
    <div className="container-main py-12">
      <div className="mb-8">
        <h1 className="section-title mb-2">Hotels & Stays</h1>
        <p className="section-subtitle">
          Curated accommodations across India&apos;s finest destinations
        </p>
      </div>

      {/* Search bar placeholder */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 mb-10 flex gap-3">
        <input
          type="text"
          placeholder="Search hotels by location or name..."
          className="flex-1 input"
        />
        <button className="btn-primary px-6 py-3 rounded-xl inline-flex items-center gap-2 text-sm font-semibold">
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_HOTELS.map((hotel) => (
          <div key={hotel.id} className="card group hover:shadow-lg transition-shadow">
            <div className="relative h-52 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={hotel.image}
                alt={hotel.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-semibold text-gray-900 text-lg leading-tight">
                  {hotel.name}
                </h3>
                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg shrink-0">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-amber-700">{hotel.rating}</span>
                </div>
              </div>
              <StarRating count={hotel.stars} />
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-2">
                <MapPin className="h-3.5 w-3.5" />
                {hotel.location}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {hotel.amenities.map((a) => (
                  <span
                    key={a}
                    className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
                  >
                    {a}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <span className="text-xl font-bold text-gray-900">
                    ₹{hotel.pricePerNight.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-gray-400"> / night</span>
                </div>
                <button className="btn-primary text-sm px-4 py-2 rounded-xl">
                  Book Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
