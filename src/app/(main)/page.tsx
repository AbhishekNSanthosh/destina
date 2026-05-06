import Link from "next/link";
import Image from "next/image";
import { MapPin, Star, Search, ArrowRight, Shield, Compass, CalendarCheck } from "lucide-react";

const FEATURED_PLACES = [
  {
    id: "1",
    name: "Taj Mahal",
    location: "Agra, Uttar Pradesh",
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800",
    rating: 4.9,
    category: "Heritage",
  },
  {
    id: "2",
    name: "Kerala Backwaters",
    location: "Alleppey, Kerala",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800",
    rating: 4.8,
    category: "Nature",
  },
  {
    id: "3",
    name: "Jaisalmer Fort",
    location: "Jaisalmer, Rajasthan",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800",
    rating: 4.7,
    category: "Heritage",
  },
];

const STATS = [
  { value: "500+", label: "Destinations" },
  { value: "28", label: "States Covered" },
  { value: "10k+", label: "Travelers" },
  { value: "4.8★", label: "Avg Rating" },
];

const FEATURES = [
  {
    icon: Search,
    title: "Smart Discovery",
    desc: "Find hidden gems by state, district, category, or keyword across all of India.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking",
    desc: "Book places, hotels, and plan your entire trip in minutes with our intuitive planner.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    desc: "Enterprise-grade security with Firebase Auth — your data is always safe.",
  },
  {
    icon: Compass,
    title: "Trip Planner",
    desc: "Build multi-day itineraries, track budgets, and share plans with fellow travellers.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1600"
            alt="India travel hero"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/80 via-gray-900/50 to-transparent" />
        </div>

        <div className="relative z-10 container-main w-full">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-full mb-6 border border-white/20">
              <MapPin className="h-4 w-4 text-amber-400" />
              Explore 500+ destinations across India
            </div>
            <h1 className="text-5xl sm:text-6xl font-extrabold text-white leading-tight mb-6">
              Discover India&apos;s{" "}
              <span className="text-amber-400">Hidden Gems</span>
            </h1>
            <p className="text-lg text-white/80 mb-8 max-w-xl leading-relaxed">
              From ancient temples to pristine beaches — plan, book, and
              experience the real India with Destina.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/places"
                className="btn-primary text-base px-8 py-4 rounded-xl inline-flex items-center gap-2"
              >
                <Search className="h-5 w-5" />
                Explore Places
              </Link>
              <Link
                href="/register"
                className="btn bg-white/10 backdrop-blur-sm text-white border border-white/30 hover:bg-white/20 text-base px-8 py-4 rounded-xl inline-flex items-center gap-2"
              >
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary-600 py-8">
        <div className="container-main">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
            {STATS.map((s) => (
              <div key={s.label}>
                <div className="text-3xl font-extrabold">{s.value}</div>
                <div className="text-primary-200 text-sm mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Places */}
      <section className="py-20 bg-gray-50">
        <div className="container-main">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Featured Destinations</h2>
              <p className="section-subtitle">
                Handpicked iconic places across India
              </p>
            </div>
            <Link
              href="/places"
              className="flex items-center gap-1 text-primary-600 font-semibold text-sm hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_PLACES.map((place) => (
              <Link
                key={place.id}
                href={`/places/${place.id}`}
                className="card group hover:shadow-lg transition-shadow duration-300"
              >
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={place.image}
                    alt={place.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <span className="absolute top-3 left-3 badge-primary">
                    {place.category}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg group-hover:text-primary-600 transition">
                        {place.name}
                      </h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3.5 w-3.5" />
                        {place.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1.5 rounded-lg">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-bold text-amber-700">
                        {place.rating}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container-main">
          <div className="text-center mb-14">
            <h2 className="section-title">Everything you need to travel smarter</h2>
            <p className="section-subtitle max-w-xl mx-auto">
              Destina brings together discovery, planning, and booking in one
              beautifully secure platform.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="text-center p-6 rounded-2xl bg-gray-50 hover:bg-primary-50 transition group"
              >
                <div className="h-12 w-12 rounded-2xl bg-primary-100 group-hover:bg-primary-200 flex items-center justify-center mx-auto mb-4 transition">
                  <f.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="container-main text-center">
          <h2 className="text-4xl font-extrabold text-white mb-4">
            Ready to explore India?
          </h2>
          <p className="text-primary-200 text-lg mb-8 max-w-md mx-auto">
            Join 10,000+ travellers who plan smarter trips with Destina.
          </p>
          <Link
            href="/register"
            className="bg-white text-primary-700 font-bold px-10 py-4 rounded-xl hover:bg-primary-50 transition inline-flex items-center gap-2"
          >
            Start for free <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  );
}
