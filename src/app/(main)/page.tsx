import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Star,
  Search,
  ArrowRight,
  Shield,
  Compass,
  CalendarCheck,
  Heart,
  Sunrise,
  CheckCircle2,
  Quote,
  Phone,
  Mail,
  Globe,
} from "lucide-react";
import { HeroCarousel } from "@/components/home/HeroCarousel";

const TRIP_CATEGORIES = [
  {
    icon: "🕌",
    label: "Pilgrimage",
    desc: "Sacred temples, mosques & shrines",
    color: "from-orange-400 to-amber-500",
    bg: "bg-orange-50",
    href: "/places?category=pilgrimage",
  },
  {
    icon: "💑",
    label: "Honeymoon",
    desc: "Romantic getaways for couples",
    color: "from-pink-400 to-rose-500",
    bg: "bg-pink-50",
    href: "/places?category=honeymoon",
  },
  {
    icon: "🏔️",
    label: "Adventure",
    desc: "Trekking, rafting & thrills",
    color: "from-green-500 to-emerald-600",
    bg: "bg-green-50",
    href: "/places?category=adventure",
  },
  {
    icon: "🏖️",
    label: "Beach",
    desc: "Pristine shores & coastal bliss",
    color: "from-cyan-400 to-blue-500",
    bg: "bg-cyan-50",
    href: "/places?category=beach",
  },
  {
    icon: "🏛️",
    label: "Heritage",
    desc: "Forts, palaces & ancient sites",
    color: "from-yellow-500 to-orange-500",
    bg: "bg-yellow-50",
    href: "/places?category=heritage",
  },
  {
    icon: "🌿",
    label: "Wildlife",
    desc: "Safaris, forests & national parks",
    color: "from-lime-500 to-green-600",
    bg: "bg-lime-50",
    href: "/places?category=wildlife",
  },
  {
    icon: "🏭",
    label: "Industrial Visit",
    desc: "Factories, ports & tech hubs",
    color: "from-slate-500 to-gray-600",
    bg: "bg-slate-50",
    href: "/places?category=industrial",
  },
  {
    icon: "🎓",
    label: "Educational",
    desc: "Universities, museums & science centres",
    color: "from-violet-500 to-purple-600",
    bg: "bg-violet-50",
    href: "/places?category=educational",
  },
  {
    icon: "⛷️",
    label: "Hill Stations",
    desc: "Cool retreats in the mountains",
    color: "from-sky-400 to-indigo-500",
    bg: "bg-sky-50",
    href: "/places?category=hill-station",
  },
  {
    icon: "👨‍👩‍👧‍👦",
    label: "Family",
    desc: "Fun-filled trips for all ages",
    color: "from-teal-400 to-cyan-500",
    bg: "bg-teal-50",
    href: "/places?category=family",
  },
  {
    icon: "🎭",
    label: "Cultural",
    desc: "Festivals, art & local traditions",
    color: "from-fuchsia-400 to-pink-500",
    bg: "bg-fuchsia-50",
    href: "/places?category=cultural",
  },
  {
    icon: "🚌",
    label: "Bus Booking",
    desc: "AC, sleeper & luxury coaches",
    color: "from-blue-500 to-blue-700",
    bg: "bg-blue-50",
    href: "/buses",
  },
];

const FEATURED_PLACES = [
  {
    id: "1",
    name: "Varanasi Ghats",
    location: "Varanasi, Uttar Pradesh",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800",
    rating: 4.9,
    category: "Pilgrimage",
    badge: "bg-orange-100 text-orange-700",
    desc: "The spiritual heart of India along the sacred Ganga river.",
  },
  {
    id: "2",
    name: "Andaman Islands",
    location: "Port Blair, Andaman",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    rating: 4.8,
    category: "Beach",
    badge: "bg-cyan-100 text-cyan-700",
    desc: "Crystal-clear turquoise waters and pristine white-sand beaches.",
  },
  {
    id: "3",
    name: "Manali",
    location: "Kullu, Himachal Pradesh",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    rating: 4.8,
    category: "Adventure",
    badge: "bg-green-100 text-green-700",
    desc: "Snow-capped peaks, Rohtang Pass and thrilling river rafting.",
  },
  {
    id: "4",
    name: "Taj Mahal",
    location: "Agra, Uttar Pradesh",
    image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800",
    rating: 4.9,
    category: "Heritage",
    badge: "bg-yellow-100 text-yellow-700",
    desc: "One of the seven wonders of the world, a symbol of eternal love.",
  },
  {
    id: "5",
    name: "Kerala Backwaters",
    location: "Alleppey, Kerala",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800",
    rating: 4.8,
    category: "Honeymoon",
    badge: "bg-pink-100 text-pink-700",
    desc: "Serene houseboat cruises through tranquil coconut-fringed canals.",
  },
  {
    id: "6",
    name: "Jim Corbett National Park",
    location: "Nainital, Uttarakhand",
    image: "https://images.unsplash.com/photo-1550358864-518f202c02ba?w=800",
    rating: 4.7,
    category: "Wildlife",
    badge: "bg-lime-100 text-lime-700",
    desc: "India's oldest national park, home to Bengal tigers and elephants.",
  },
];

const STATS = [
  { value: "500+", label: "Destinations", icon: "🗺️" },
  { value: "28", label: "States Covered", icon: "🏳️" },
  { value: "10k+", label: "Happy Travellers", icon: "😊" },
  { value: "4.8★", label: "Average Rating", icon: "⭐" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Search,
    title: "Search & Discover",
    desc: "Browse 500+ destinations by trip type, state, budget, or keyword. Find everything from pilgrim sites to beach resorts.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    step: "02",
    icon: CalendarCheck,
    title: "Plan Your Trip",
    desc: "Build multi-day itineraries, pick hotels, restaurants, and activities — all in one place with our smart planner.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    step: "03",
    icon: Heart,
    title: "Book & Go",
    desc: "Confirm bookings securely, share your plan with travel companions, and start your adventure stress-free.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
];

const TESTIMONIALS = [
  {
    name: "Priya Sharma",
    location: "Mumbai",
    avatar: "PS",
    avatarBg: "from-pink-400 to-rose-500",
    text: "Planned our entire Rajasthan honeymoon through Destina — the itinerary builder is a game-changer. Every hotel and restaurant recommendation was spot on!",
    trip: "Honeymoon · Rajasthan",
    rating: 5,
  },
  {
    name: "Rajesh Kumar",
    location: "Bangalore",
    avatar: "RK",
    avatarBg: "from-blue-500 to-blue-700",
    text: "Our college industrial visit to ISRO Bangalore was perfectly organised using Destina. The educational trip section had all the details we needed.",
    trip: "Industrial Visit · Bangalore",
    rating: 5,
  },
  {
    name: "Ananya Nair",
    location: "Chennai",
    avatar: "AN",
    avatarBg: "from-amber-400 to-orange-500",
    text: "Found all the pilgrimage sites in Tamil Nadu through Destina. The pilgrim route planner saved us hours of research. Highly recommended!",
    trip: "Pilgrimage · Tamil Nadu",
    rating: 5,
  },
];

const HIGHLIGHTS = [
  {
    icon: Shield,
    title: "Secure Bookings",
    desc: "End-to-end encrypted transactions with verified accommodations.",
  },
  {
    icon: Globe,
    title: "Pan-India Coverage",
    desc: "Every state, every corner — from Leh to Kanyakumari.",
  },
  {
    icon: Phone,
    title: "24/7 Support",
    desc: "Travel concierge available round the clock for any assistance.",
  },
  {
    icon: Mail,
    title: "Personalised Picks",
    desc: "AI-powered recommendations tailored to your travel style.",
  },
];

const POPULAR_SEARCHES = [
  "Rajasthan",
  "Goa Beaches",
  "Char Dham",
  "Ladakh",
  "Darjeeling",
  "Coorg",
];

const TRIP_INSPIRATIONS = [
  {
    title: "Golden Triangle",
    places: "Delhi · Agra · Jaipur",
    duration: "7 Days",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=600",
    tag: "Heritage",
    tagColor: "bg-yellow-500",
  },
  {
    title: "South India Temple Trail",
    places: "Chennai · Madurai · Rameswaram",
    duration: "10 Days",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600",
    tag: "Pilgrimage",
    tagColor: "bg-orange-500",
  },
  {
    title: "Himalayan Honeymoon",
    places: "Shimla · Manali · Spiti",
    duration: "12 Days",
    image: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=600",
    tag: "Honeymoon",
    tagColor: "bg-pink-500",
  },
];

export default function HomePage() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden -mt-16">
        <HeroCarousel />

        {/* Floating pills */}
        <div className="absolute top-[28%] left-[7%] hidden lg:flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3.5 py-1.5 text-white/90 text-xs font-medium animate-fade-in">
          <MapPin className="h-3 w-3 text-amber-400 shrink-0" />
          Varanasi Ghats
        </div>
        <div className="absolute top-[38%] right-[8%] hidden lg:flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3.5 py-1.5 text-white/90 text-xs font-medium animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <MapPin className="h-3 w-3 text-amber-400 shrink-0" />
          Manali, Himachal
        </div>
        <div className="absolute bottom-[28%] left-[10%] hidden lg:flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3.5 py-1.5 text-white/90 text-xs font-medium animate-fade-in" style={{ animationDelay: "0.6s" }}>
          <MapPin className="h-3 w-3 text-amber-400 shrink-0" />
          Goa Beaches
        </div>
        <div className="absolute top-[22%] right-[20%] hidden lg:flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3.5 py-1.5 text-white/90 text-xs font-medium animate-fade-in" style={{ animationDelay: "0.9s" }}>
          <MapPin className="h-3 w-3 text-amber-400 shrink-0" />
          Leh · Ladakh
        </div>
        <div className="absolute bottom-[38%] right-[6%] hidden lg:flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3.5 py-1.5 text-white/90 text-xs font-medium animate-fade-in" style={{ animationDelay: "1.1s" }}>
          <MapPin className="h-3 w-3 text-amber-400 shrink-0" />
          Kerala Backwaters
        </div>
        <div className="absolute bottom-[20%] right-[22%] hidden lg:flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full px-3.5 py-1.5 text-white/90 text-xs font-medium animate-fade-in" style={{ animationDelay: "1.3s" }}>
          <MapPin className="h-3 w-3 text-amber-400 shrink-0" />
          Jaisalmer Fort
        </div>

        <div className="relative z-10 text-center px-4 sm:px-6 max-w-3xl mx-auto w-full pt-20">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-snug tracking-tight mb-4">
            Every Trip,{" "}
            <span className="text-amber-400">One Platform</span>
          </h1>

          <p className="text-base sm:text-lg text-white/70 mb-8 max-w-xl mx-auto leading-relaxed">
            Pilgrimage, honeymoon, adventure, bus booking & more — plan every
            kind of trip with Destina.
          </p>

          {/* Search bar */}
          <div className="flex items-center gap-2 max-w-lg mx-auto bg-white rounded-xl p-1.5 mb-6">
            <Search className="h-4 w-4 text-gray-400 ml-2 shrink-0" />
            <input
              type="text"
              placeholder="Search destinations, hotels, buses…"
              className="flex-1 text-gray-800 placeholder-gray-400 text-sm bg-transparent outline-none py-2"
            />
            <Link
              href="/places"
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors duration-200 shrink-0"
            >
              Search
            </Link>
          </div>

          {/* Popular searches */}
          <div className="flex items-center justify-center flex-wrap gap-2">
            <span className="text-white/40 text-xs">Popular:</span>
            {POPULAR_SEARCHES.map((s) => (
              <Link
                key={s}
                href={`/places?q=${encodeURIComponent(s)}`}
                className="text-xs text-white/70 hover:text-white bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-1 rounded-full transition-colors duration-200"
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trip Categories ── */}
      <section className="py-20 bg-white">
        <div className="w-full px-[5vw]">
          <div className="text-center mb-12">
            <h2 className="section-title">Plan Any Kind of Trip</h2>
            <p className="section-subtitle max-w-2xl mx-auto">
              From spiritual journeys to adrenaline adventures — discover
              curated destinations for every travel style.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {TRIP_CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={cat.href}
                className={`group flex flex-col items-center text-center p-5 rounded-2xl ${cat.bg} transition-all duration-300 hover:-translate-y-1 cursor-pointer`}
              >
                <span className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">
                  {cat.icon}
                </span>
                <span className="font-semibold text-gray-900 text-sm leading-tight mb-1">
                  {cat.label}
                </span>
                <span className="text-xs text-gray-500 leading-tight hidden sm:block">
                  {cat.desc}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

            {/* ── Stats bar ── */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 py-8">
        <div className="container-main">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1">
                <span className="text-2xl">{s.icon}</span>
                <div className="text-3xl font-extrabold">{s.value}</div>
                <div className="text-blue-200 text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Destinations ── */}
      <section className="py-20 bg-gray-50">
        <div className="w-full px-[5vw]">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="section-title">Featured Destinations</h2>
              <p className="section-subtitle">
                Handpicked iconic places across every travel category
              </p>
            </div>
            <Link
              href="/places"
              className="flex items-center gap-1 text-primary-600 font-semibold text-sm hover:underline shrink-0"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_PLACES.map((place) => (
              <Link
                key={place.id}
                href={`/places/${place.id}`}
                className="card group transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative h-52 overflow-hidden">
                  <Image
                    src={place.image}
                    alt={place.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <span
                    className={`absolute top-3 left-3 badge ${place.badge} text-xs font-semibold`}
                  >
                    {place.category}
                  </span>
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-bold text-white">
                      {place.rating}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-gray-900 text-lg group-hover:text-primary-600 transition mb-1">
                    {place.name}
                  </h3>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {place.location}
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                    {place.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trip Inspiration ── */}
      <section className="py-20 bg-white">
        <div className="w-full px-[5vw]">
          <div className="text-center mb-12">
            <h2 className="section-title">Popular Itineraries</h2>
            <p className="section-subtitle max-w-xl mx-auto">
              Ready-to-go curated trip plans — just pick one and start packing.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRIP_INSPIRATIONS.map((trip) => (
              <Link
                key={trip.title}
                href="/places"
                className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative h-64">
                  <Image
                    src={trip.image}
                    alt={trip.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <span
                    className={`absolute top-4 left-4 ${trip.tagColor} text-white text-xs font-bold px-3 py-1 rounded-full`}
                  >
                    {trip.tag}
                  </span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <h3 className="font-bold text-xl mb-1">{trip.title}</h3>
                  <p className="text-sm text-white/80 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {trip.places}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-sm text-white/70 flex items-center gap-1">
                      <CalendarCheck className="h-3.5 w-3.5" />
                      {trip.duration}
                    </span>
                    <span className="text-sm font-semibold flex items-center gap-1 text-amber-300 group-hover:gap-2 transition-all">
                      View Plan <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="container-main">
          <div className="text-center mb-14">
            <h2 className="section-title">How Destina Works</h2>
            <p className="section-subtitle max-w-xl mx-auto">
              Plan your perfect trip in three simple steps — no travel agent
              needed.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-[33%] right-[33%] h-0.5 bg-gradient-to-r from-blue-200 via-blue-300 to-blue-200 z-0" />
            {HOW_IT_WORKS.map((step) => (
              <div
                key={step.step}
                className="relative z-10 flex flex-col items-center text-center p-8 bg-white rounded-2xl border border-gray-100 transition-shadow duration-300"
              >
                <div className="relative mb-6">
                  <div
                    className={`h-16 w-16 rounded-2xl ${step.bg} flex items-center justify-center`}
                  >
                    <step.icon className={`h-7 w-7 ${step.color}`} />
                  </div>
                  <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                    {step.step.slice(-1)}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Marquee strip ── */}
      <div className="relative bg-white border-y border-gray-100 py-6 overflow-hidden select-none">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-white to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-white to-transparent" />

        <div className="flex gap-4 mb-3 marquee-left">
          {[
            { emoji: "🕌", text: "Varanasi Ghats" },
            { emoji: "🏔️", text: "Leh · Ladakh" },
            { emoji: "🏖️", text: "Goa Beaches" },
            { emoji: "💑", text: "Kerala Backwaters" },
            { emoji: "🐯", text: "Ranthambore Safari" },
            { emoji: "🏛️", text: "Hampi Ruins" },
            { emoji: "⛷️", text: "Shimla Hill Station" },
            { emoji: "🌅", text: "Kanyakumari Sunrise" },
            { emoji: "🎡", text: "Jaipur Pink City" },
            { emoji: "🏕️", text: "Coorg Camping" },
            { emoji: "🌊", text: "Andaman Diving" },
            { emoji: "🕌", text: "Varanasi Ghats" },
            { emoji: "🏔️", text: "Leh · Ladakh" },
            { emoji: "🏖️", text: "Goa Beaches" },
            { emoji: "💑", text: "Kerala Backwaters" },
            { emoji: "🐯", text: "Ranthambore Safari" },
            { emoji: "🏛️", text: "Hampi Ruins" },
            { emoji: "⛷️", text: "Shimla Hill Station" },
            { emoji: "🌅", text: "Kanyakumari Sunrise" },
            { emoji: "🎡", text: "Jaipur Pink City" },
            { emoji: "🏕️", text: "Coorg Camping" },
            { emoji: "🌊", text: "Andaman Diving" },
          ].map((item, i) => (
            <span key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 border border-gray-200 text-gray-700 text-sm font-medium whitespace-nowrap shrink-0">
              <span className="text-base">{item.emoji}</span>
              {item.text}
            </span>
          ))}
        </div>

        <div className="flex gap-4 marquee-right">
          {[
            { emoji: "🎓", text: "ISRO Industrial Visit" },
            { emoji: "🌿", text: "Kaziranga Wildlife" },
            { emoji: "🏄", text: "Varkala Surf" },
            { emoji: "🎭", text: "Durga Puja · Kolkata" },
            { emoji: "🧘", text: "Rishikesh Yoga" },
            { emoji: "🍵", text: "Munnar Tea Gardens" },
            { emoji: "🎆", text: "Pushkar Camel Fair" },
            { emoji: "🚂", text: "Darjeeling Toy Train" },
            { emoji: "🌋", text: "Cherrapunji Monsoon" },
            { emoji: "🏯", text: "Jaisalmer Fort" },
            { emoji: "🌸", text: "Valley of Flowers" },
            { emoji: "🚌", text: "Bus Booking" },
            { emoji: "🎓", text: "ISRO Industrial Visit" },
            { emoji: "🌿", text: "Kaziranga Wildlife" },
            { emoji: "🏄", text: "Varkala Surf" },
            { emoji: "🎭", text: "Durga Puja · Kolkata" },
            { emoji: "🧘", text: "Rishikesh Yoga" },
            { emoji: "🍵", text: "Munnar Tea Gardens" },
            { emoji: "🎆", text: "Pushkar Camel Fair" },
            { emoji: "🚂", text: "Darjeeling Toy Train" },
            { emoji: "🌋", text: "Cherrapunji Monsoon" },
            { emoji: "🏯", text: "Jaisalmer Fort" },
            { emoji: "🌸", text: "Valley of Flowers" },
          ].map((item, i) => (
            <span key={i} className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-50 border border-gray-200 text-gray-700 text-sm font-medium whitespace-nowrap shrink-0">
              <span className="text-base">{item.emoji}</span>
              {item.text}
            </span>
          ))}
        </div>
      </div>

      {/* ── Testimonials ── */}
      <section className="py-20 bg-white">
        <div className="w-full px-[5vw]">
          <div className="text-center mb-12">
            <h2 className="section-title">What Travellers Say</h2>
            <p className="section-subtitle">
              Real experiences from our community of explorers
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="bg-gray-50 rounded-2xl p-6 flex flex-col"
              >
                <Quote className="h-8 w-8 text-blue-200 mb-4 shrink-0" />
                <p className="text-gray-700 text-sm leading-relaxed flex-1 mb-6">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className={`h-11 w-11 rounded-full bg-gradient-to-br ${t.avatarBg} flex items-center justify-center shrink-0`}
                  >
                    <span className="text-xs font-bold text-white">
                      {t.avatar}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {t.name}
                    </p>
                    <p className="text-xs text-gray-500">{t.location}</p>
                  </div>
                  <div className="ml-auto text-right">
                    <div className="flex gap-0.5 mb-0.5 justify-end">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3 w-3 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-400">{t.trip}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      

      {/* ── Why Choose Destina ── */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="w-full px-[5vw]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-extrabold text-gray-900 leading-tight mb-4">
                Your complete
                <span className="text-primary-600"> travel companion</span>
                <br />
                for every journey
              </h2>
              <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                Whether you&apos;re on a spiritual yatra, a romantic getaway,
                an educational tour, or a thrill-seeking adventure — Destina
                has every detail covered.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  "500+ verified destinations across all 28 states",
                  "Curated pilgrim routes, honeymoon packages & more",
                  "Integrated hotel, restaurant & bus booking",
                  "Group trip planning with shared itineraries",
                  "Offline access to your saved plans",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="btn-primary text-base px-8 py-4 rounded-xl inline-flex items-center gap-2"
              >
                Start Planning Free <ArrowRight className="h-5 w-5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {HIGHLIGHTS.map((h) => (
                <div
                  key={h.title}
                  className="bg-white rounded-2xl p-6 border border-gray-100"
                >
                  <div className="h-11 w-11 rounded-xl bg-primary-50 flex items-center justify-center mb-4">
                    <h.icon className="h-5 w-5 text-primary-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {h.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {h.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-28 bg-white relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-100 opacity-60 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-amber-100 opacity-60 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-indigo-50 opacity-50 blur-3xl pointer-events-none" />

        <div className="container-main text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 text-sm font-medium px-5 py-2 rounded-full mb-8 border border-amber-200">
            <Sunrise className="h-4 w-4 text-amber-500" />
            Your next adventure awaits
          </div>

          {/* Heading */}
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 mb-5 leading-tight tracking-tight">
            Ready to explore{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 bg-clip-text text-transparent">
              India?
            </span>
          </h2>

          <p className="text-gray-500 text-lg mb-10 max-w-md mx-auto leading-relaxed">
            Join 10,000+ travellers who plan smarter, richer trips with
            Destina — completely free.
          </p>

          {/* Trust badges */}
          <div className="flex flex-wrap justify-center gap-6 mb-10 text-sm text-gray-400">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Free forever</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> No credit card needed</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> 500+ destinations</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-10 py-4 rounded-xl transition-colors duration-200 inline-flex items-center gap-2"
            >
              Get started for free <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/places"
              className="bg-white border border-gray-200 text-gray-700 font-semibold px-10 py-4 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-colors duration-200 inline-flex items-center gap-2"
            >
              <Compass className="h-5 w-5 text-blue-500" />
              Browse destinations
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
