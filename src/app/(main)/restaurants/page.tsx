import { Search, Star, MapPin, Utensils } from "lucide-react";

const SAMPLE_RESTAURANTS = [
  {
    id: "1",
    name: "Indian Accent",
    location: "New Delhi",
    cuisine: ["Modern Indian", "Fine Dining"],
    priceRange: "luxury",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
  },
  {
    id: "2",
    name: "Karavalli",
    location: "Bengaluru, Karnataka",
    cuisine: ["Coastal", "Seafood"],
    priceRange: "fine",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800",
  },
  {
    id: "3",
    name: "Bukhara",
    location: "New Delhi",
    cuisine: ["North Indian", "Mughlai"],
    priceRange: "fine",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800",
  },
];

const priceRangeLabel: Record<string, string> = {
  budget: "Budget",
  mid: "Mid-range",
  fine: "Fine Dining",
  luxury: "Luxury",
};

export default function RestaurantsPage() {
  return (
    <div className="container-main py-12">
      <div className="mb-8">
        <h1 className="section-title mb-2">Restaurants & Dining</h1>
        <p className="section-subtitle">
          Authentic flavours from every corner of India
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-4 mb-10 flex gap-3">
        <input
          type="text"
          placeholder="Search by cuisine, restaurant, or city..."
          className="flex-1 input"
        />
        <button className="btn-primary px-6 py-3 rounded-xl inline-flex items-center gap-2 text-sm font-semibold">
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_RESTAURANTS.map((r) => (
          <div key={r.id} className="card group hover:shadow-lg transition-shadow">
            <div className="relative h-52 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={r.image}
                alt={r.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 right-3 badge-primary">
                {priceRangeLabel[r.priceRange]}
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900 text-lg">{r.name}</h3>
                <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg shrink-0">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-amber-700">{r.rating}</span>
                </div>
              </div>
              <p className="text-sm text-gray-500 flex items-center gap-1 mb-3">
                <MapPin className="h-3.5 w-3.5" />
                {r.location}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {r.cuisine.map((c) => (
                  <span
                    key={c}
                    className="flex items-center gap-1 text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full"
                  >
                    <Utensils className="h-3 w-3" />
                    {c}
                  </span>
                ))}
              </div>
              <button className="mt-4 w-full btn-outline text-sm py-2.5 rounded-xl">
                View Menu & Reserve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
