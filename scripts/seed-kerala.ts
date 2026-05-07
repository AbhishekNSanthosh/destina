/**
 * Kerala Tourism Data Seeder
 * Usage: npm run seed:kerala
 *
 * Seeds MongoDB with real Kerala tourism data:
 *  - Alappuzha (Alleppey) district — beaches, backwaters, temples
 *  - Ernakulam (Kochi) — heritage, urban
 *  - Munnar (Idukki) — hill station, nature
 *  - Thiruvananthapuram — cultural, beaches
 *  - Featured places, testimonials, site stats
 */

import "dotenv/config";
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set in environment variables.");
  process.exit(1);
}

// ── Schema stubs (mirrors production models) ──────────────

const PlaceSchema = new mongoose.Schema(
  {
    name: String, slug: { type: String, unique: true }, description: String,
    shortDescription: String, state: String, district: String, city: String,
    coordinates: { lat: Number, lng: Number },
    location: { type: { type: String, enum: ["Point"] }, coordinates: [Number] },
    category: String, tags: [String],
    images: [{ url: String, caption: String, isPrimary: Boolean }],
    coverImage: String, rating: { type: Number, default: 4.5 },
    reviewCount: { type: Number, default: 0 },
    entryFee: { type: Number, default: null },
    openingHours: {
      monday: String, tuesday: String, wednesday: String, thursday: String,
      friday: String, saturday: String, sunday: String,
    },
    bestTimeToVisit: String, nearbyAttractions: [String], amenities: [String],
    activities: [String], travelTips: [String],
    isFeatured: { type: Boolean, default: false },
    viewCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: String, default: "system" },
  },
  { timestamps: true, versionKey: false }
);
PlaceSchema.index({ location: "2dsphere" });
PlaceSchema.index({ name: "text", description: "text", tags: "text" });

const FeaturedPlaceSchema = new mongoose.Schema(
  { placeId: { type: mongoose.Schema.Types.ObjectId, ref: "Place" }, priority: Number, badge: String, badgeColor: String, isActive: Boolean },
  { timestamps: true, versionKey: false }
);

const TestimonialSchema = new mongoose.Schema(
  {
    name: String, location: String, avatarInitials: String,
    avatarGradient: String, text: String, tripType: String,
    rating: Number, isActive: Boolean, order: Number,
  },
  { timestamps: true, versionKey: false }
);

const SiteStatsSchema = new mongoose.Schema(
  { key: { type: String, unique: true }, value: Number, label: String, icon: String },
  { timestamps: true, versionKey: false }
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Place = (mongoose.models.Place ?? mongoose.model("Place", PlaceSchema)) as any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FeaturedPlace = (mongoose.models.FeaturedPlace ?? mongoose.model("FeaturedPlace", FeaturedPlaceSchema)) as any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Testimonial = (mongoose.models.Testimonial ?? mongoose.model("Testimonial", TestimonialSchema)) as any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SiteStats = (mongoose.models.SiteStats ?? mongoose.model("SiteStats", SiteStatsSchema)) as any;

// ── Helper ────────────────────────────────────────────────

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").trim();
}

function geoPoint(lat: number, lng: number) {
  return { type: "Point" as const, coordinates: [lng, lat] as [number, number] };
}

// ── Kerala places data ────────────────────────────────────

const KERALA_PLACES = [
  // ── Alappuzha district ──────────────────────────────────
  {
    name: "Alappuzha Beach",
    shortDescription: "A scenic beach on the Laccadive Sea with an iconic 150-year-old pier.",
    description: "Alappuzha Beach, also known as Alleppey Beach, stretches along the Arabian Sea coast of Kerala. Renowned for its beautiful landscape, the beach features a famous 150-year-old pier that extends into the sea, a historic lighthouse, and the serene backwaters that merge near the shore. The golden sands are lined with coconut palms, and the beach comes alive during the Nehru Trophy Boat Race season. The nearby fishing village adds an authentic cultural dimension to the visit.",
    state: "Kerala", district: "Alappuzha", city: "Alappuzha",
    coordinates: { lat: 9.4981, lng: 76.3388 },
    category: "beach",
    tags: ["beach", "pier", "lighthouse", "sunset", "backwaters", "coconut grove"],
    coverImage: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800", caption: "Alappuzha Beach at sunset", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1590004953392-5aba2e72269a?w=800", caption: "The historic pier", isPrimary: false },
    ],
    entryFee: 0,
    bestTimeToVisit: "November to February — cool sea breeze and pleasant weather. Avoid monsoon (June–August) for safety.",
    nearbyAttractions: ["Alappuzha Lighthouse", "Nehru Trophy Race Track", "Krishnapuram Palace", "Marari Beach"],
    amenities: ["Parking", "Restrooms", "Changing Rooms", "Food Stalls", "First Aid"],
    activities: ["Swimming", "Beach Volleyball", "Photography", "Fishing", "Sunset Viewing", "Pier Walking"],
    travelTips: [
      "Visit early morning or evening to avoid the midday heat.",
      "The pier is safe to walk on — great photo spot at sunset.",
      "Houseboat rides can be booked from the nearby canal jetties.",
      "The Nehru Trophy Boat Race (August) is worth planning a visit around.",
    ],
    openingHours: { monday: "Open 24hrs", tuesday: "Open 24hrs", wednesday: "Open 24hrs", thursday: "Open 24hrs", friday: "Open 24hrs", saturday: "Open 24hrs", sunday: "Open 24hrs" },
    rating: 4.5, reviewCount: 842, isFeatured: true,
  },
  {
    name: "Kerala Backwaters — Alleppey",
    shortDescription: "A vast network of lagoons, lakes, and canals stretching parallel to the Arabian Sea coast.",
    description: "The Kerala Backwaters near Alleppey form one of the most unique ecosystems in the world — a 900 km network of waterways, lagoons, and canals teeming with birdlife and flanked by coconut groves. Houseboat (kettuvallam) cruises through these tranquil waters, passing through tiny islands and villages, offer an unforgettable experience. Vembanad Lake, the longest lake in India, is the centrepiece of this region. The backwaters are home to migratory birds, otters, and kingfishers, making it a paradise for nature lovers.",
    state: "Kerala", district: "Alappuzha", city: "Alappuzha",
    coordinates: { lat: 9.5203, lng: 76.3356 },
    category: "nature",
    tags: ["backwaters", "houseboat", "kerala", "vembanad", "birdwatching", "nature", "cruise"],
    coverImage: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800", caption: "Houseboat on Kerala backwaters", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800", caption: "Vembanad Lake at dawn", isPrimary: false },
    ],
    entryFee: null,
    bestTimeToVisit: "October to March — calm waters and clear skies perfect for houseboat trips.",
    nearbyAttractions: ["Pathiramanal Island", "Kumarakom Bird Sanctuary", "Kuttanad — Venice of the East", "Marari Beach"],
    amenities: ["Houseboat Rentals", "Day Cruise Boats", "Restaurant", "Guide Services", "Life Jackets"],
    activities: ["Houseboat Cruise", "Canoeing", "Birdwatching", "Village Walks", "Fishing", "Photography"],
    travelTips: [
      "Book houseboats at least 2 weeks in advance during peak season (December–January).",
      "Opt for a premium houseboat with AC for overnight stays.",
      "Sunrise on the backwaters is breathtaking — don't sleep in.",
      "Carry insect repellent for evening stays near the water.",
    ],
    openingHours: { monday: "Open 24hrs", tuesday: "Open 24hrs", wednesday: "Open 24hrs", thursday: "Open 24hrs", friday: "Open 24hrs", saturday: "Open 24hrs", sunday: "Open 24hrs" },
    rating: 4.9, reviewCount: 2104, isFeatured: true,
  },
  {
    name: "Krishnapuram Palace",
    shortDescription: "An 18th-century palace museum showcasing Kerala's traditional architecture and royal heritage.",
    description: "Krishnapuram Palace is an excellent example of the Kerala style of architecture, featuring a sloping roof and beautiful murals. Built by Marthanda Varma, the palace is set amidst beautiful gardens and houses a museum that displays paintings, antiques, and the famous large mural depicting the Gajendra Moksham. The palace is surrounded by a scenic garden with a small pond, and the quiet grounds offer a serene contrast to the bustling town of Kayamkulam nearby.",
    state: "Kerala", district: "Alappuzha", city: "Kayamkulam",
    coordinates: { lat: 9.1730, lng: 76.4900 },
    category: "heritage",
    tags: ["palace", "museum", "murals", "heritage", "kerala architecture", "history"],
    coverImage: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", caption: "Krishnapuram Palace facade", isPrimary: true },
    ],
    entryFee: 30,
    bestTimeToVisit: "October to March for comfortable weather.",
    nearbyAttractions: ["Alappuzha Beach", "Ambalapuzha Sree Krishna Temple", "Harippad Temple"],
    amenities: ["Parking", "Restrooms", "Museum Guide", "Souvenir Shop"],
    activities: ["Museum Tour", "Architecture Photography", "Mural Viewing", "Garden Walk"],
    travelTips: [
      "Photography is allowed inside but no flash near the murals.",
      "Hire a guide to understand the historical significance of exhibits.",
      "Combine the visit with Ambalapuzha temple (15 km away).",
    ],
    openingHours: { monday: "9:00 AM – 5:00 PM", tuesday: "9:00 AM – 5:00 PM", wednesday: "9:00 AM – 5:00 PM", thursday: "9:00 AM – 5:00 PM", friday: "9:00 AM – 5:00 PM", saturday: "9:00 AM – 5:00 PM", sunday: "Closed" },
    rating: 4.2, reviewCount: 387, isFeatured: false,
  },
  {
    name: "Marari Beach",
    shortDescription: "An unspoilt, serene beach known for its calm waters and traditional fishing village.",
    description: "Marari Beach is one of Kerala's best-kept secrets — a pristine, uncrowded beach flanked by swaying coconut palms and casuarina trees. Unlike the more commercialised Alappuzha Beach, Marari retains its raw natural beauty and tranquil atmosphere. The beach is an excellent spot for swimming (outside monsoon), yoga retreats, and authentic interactions with the local Arattupuzha fishing community. The gentle waves and golden sands make it ideal for families and couples seeking a peaceful coastal escape.",
    state: "Kerala", district: "Alappuzha", city: "Mararikulam",
    coordinates: { lat: 9.5833, lng: 76.3000 },
    category: "beach",
    tags: ["beach", "uncrowded", "serene", "coconut grove", "fishing village", "swimming"],
    coverImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800", caption: "Marari Beach pristine shore", isPrimary: true },
    ],
    entryFee: 0,
    bestTimeToVisit: "November to March — ideal for swimming and sunbathing.",
    nearbyAttractions: ["Alappuzha Beach", "Kerala Backwaters", "St. Andrew's Church"],
    amenities: ["Parking", "Beach Shacks", "Volleyball Court", "Sun Loungers"],
    activities: ["Swimming", "Sunbathing", "Yoga", "Fishing with locals", "Cycling", "Photography"],
    travelTips: [
      "Stay at one of the beach resorts for a sunrise view directly from your room.",
      "Rent a bicycle and explore the nearby paddy fields and villages.",
      "Avoid swimming during June–September monsoon due to rough sea.",
    ],
    openingHours: { monday: "Open 24hrs", tuesday: "Open 24hrs", wednesday: "Open 24hrs", thursday: "Open 24hrs", friday: "Open 24hrs", saturday: "Open 24hrs", sunday: "Open 24hrs" },
    rating: 4.7, reviewCount: 612, isFeatured: false,
  },

  // ── Ernakulam (Kochi) ───────────────────────────────────
  {
    name: "Fort Kochi",
    shortDescription: "A historically rich colonial quarter with Chinese fishing nets, Dutch palaces and Portuguese churches.",
    description: "Fort Kochi is a living museum of India's colonial past, where Portuguese, Dutch, and British influences blend seamlessly with traditional Kerala culture. The iconic Chinese fishing nets (cheena vala) at the seafront are the most photographed sight in Kerala. The neighbourhood is a labyrinth of heritage buildings, art galleries, spice markets, and cafes, making it the cultural heartbeat of Kochi. The Santa Cruz Basilica, Mattancherry Palace (Dutch Palace), and the Jewish Synagogue are all within walking distance. Fort Kochi's thriving art scene — anchored by the Kochi–Muziris Biennale — draws artists and visitors from around the world.",
    state: "Kerala", district: "Ernakulam", city: "Kochi",
    coordinates: { lat: 9.9658, lng: 76.2418 },
    category: "heritage",
    tags: ["heritage", "chinese fishing nets", "colonial", "kochi", "biennale", "art", "church", "jewish synagogue"],
    coverImage: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=800", caption: "Chinese fishing nets at sunset", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=800", caption: "Fort Kochi streets", isPrimary: false },
    ],
    entryFee: 0,
    bestTimeToVisit: "October to March — pleasant weather and the Biennale (Dec–Mar) every alternate year.",
    nearbyAttractions: ["Mattancherry Palace", "Jewish Synagogue", "Santa Cruz Basilica", "Vypeen Island"],
    amenities: ["Ferry Service", "Cycle Rentals", "Restaurants", "Art Galleries", "Heritage Walks"],
    activities: ["Heritage Walk", "Art Gallery Tours", "Sunset Photography", "Seafood Dining", "Boat Cruise", "Cycling"],
    travelTips: [
      "Walk or cycle — Fort Kochi is compact and best explored on foot.",
      "Visit during Kochi–Muziris Biennale (Dec–Mar, alternate years) for the full art experience.",
      "Try the fresh catch at the Chinese fishing nets — sold and cooked right at the waterfront.",
      "Book a sunset ferry cruise from the Customs Jetty for stunning views.",
    ],
    openingHours: { monday: "Open 24hrs", tuesday: "Open 24hrs", wednesday: "Open 24hrs", thursday: "Open 24hrs", friday: "Open 24hrs", saturday: "Open 24hrs", sunday: "Open 24hrs" },
    rating: 4.8, reviewCount: 3250, isFeatured: true,
  },

  // ── Idukki (Munnar) ────────────────────────────────────
  {
    name: "Munnar Tea Gardens",
    shortDescription: "Sprawling high-altitude tea plantations with misty peaks, wildlife, and cool mountain air.",
    description: "Munnar is India's premier tea-growing destination, perched at 1,600 metres in the Idukki district of Kerala. The rolling hills blanketed in emerald green tea bushes create one of the most photogenic landscapes in South Asia. Munnar is home to the Eravikulam National Park — the last refuge of the endangered Nilgiri Tahr — as well as Anamudi, the highest peak in South India. The region offers mist-shrouded treks, cascading waterfalls like Attukal and Cheeyappara, and the unique Neelakurinji flower that blooms once every 12 years.",
    state: "Kerala", district: "Idukki", city: "Munnar",
    coordinates: { lat: 10.0889, lng: 77.0595 },
    category: "hill_station",
    tags: ["tea gardens", "hill station", "munnar", "trekking", "wildlife", "nilgiri tahr", "neelakurinji", "waterfall"],
    coverImage: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?w=800", caption: "Munnar tea gardens at dawn", isPrimary: true },
      { url: "https://images.unsplash.com/photo-1471879832106-c7ab9e0cee23?w=800", caption: "Eravikulam National Park", isPrimary: false },
    ],
    entryFee: null,
    bestTimeToVisit: "September to May — avoid heavy monsoon months (June–August). September–October for waterfalls.",
    nearbyAttractions: ["Eravikulam National Park", "Mattupetty Dam", "Attukal Waterfalls", "Echo Point", "Top Station"],
    amenities: ["Hotels", "Tea Factory Tours", "Restaurants", "Trekking Guides", "Parking"],
    activities: ["Tea Plantation Walks", "Trekking", "Wildlife Spotting", "Waterfall Visits", "Camping", "Photography"],
    travelTips: [
      "Book Eravikulam National Park tickets online in advance — daily entry is limited.",
      "Start early morning drives to Top Station for sunrise views over the Western Ghats.",
      "Visit a working tea factory for a free guided tour of tea processing.",
      "Carry warm clothes — evenings can drop to 8–10°C in December–January.",
    ],
    openingHours: { monday: "Open 24hrs", tuesday: "Open 24hrs", wednesday: "Open 24hrs", thursday: "Open 24hrs", friday: "Open 24hrs", saturday: "Open 24hrs", sunday: "Open 24hrs" },
    rating: 4.8, reviewCount: 4100, isFeatured: true,
  },

  // ── Thiruvananthapuram ─────────────────────────────────
  {
    name: "Padmanabhaswamy Temple",
    shortDescription: "One of the richest temples in the world, dedicated to Lord Vishnu in reclining posture.",
    description: "The Sree Padmanabhaswamy Temple in Thiruvananthapuram is one of the 108 Divya Desams and the wealthiest religious institution in the world, with a treasure estimated at over ₹1 lakh crore. The main deity, Lord Vishnu, is depicted in the Ananthasayanam (cosmic sleep) posture on the divine serpent Anantha. The temple's Dravidian architecture, with its magnificent seven-storey gopuram (tower), is breathtaking. Only Hindus are allowed entry, and traditional dress code (dhoti for men, sari/set-mundu for women) is strictly enforced.",
    state: "Kerala", district: "Thiruvananthapuram", city: "Thiruvananthapuram",
    coordinates: { lat: 8.4815, lng: 76.9521 },
    category: "religious",
    tags: ["temple", "vishnu", "padmanabhaswamy", "dravidian", "pilgrimage", "thiruvananthapuram", "heritage"],
    coverImage: "https://images.unsplash.com/photo-1568952433726-3896e3881c65?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1568952433726-3896e3881c65?w=800", caption: "Padmanabhaswamy Temple gopuram", isPrimary: true },
    ],
    entryFee: 0,
    bestTimeToVisit: "October to March. Special darshan during Alpashi festival (Oct–Nov).",
    nearbyAttractions: ["Napier Museum", "Zoological Park", "Kovalam Beach", "Ponmudi Hill Station"],
    amenities: ["Dress Rental", "Cloak Room", "Prasadam Counter", "Guide Service"],
    activities: ["Temple Darshan", "Religious Photography (exterior only)", "Cultural Learning", "Festival Attendance"],
    travelTips: [
      "Mandatory dress code: men in dhoti (available for rent), women in set-mundu or sari.",
      "Non-Hindus are not permitted inside. Respect the tradition.",
      "Arrive by 6:00 AM for the first darshan to avoid long queues.",
      "The temple is closed between 1:00 PM – 3:15 PM every day.",
    ],
    openingHours: { monday: "3:30 AM – 12:00 PM, 5:00 PM – 7:20 PM", tuesday: "3:30 AM – 12:00 PM, 5:00 PM – 7:20 PM", wednesday: "3:30 AM – 12:00 PM, 5:00 PM – 7:20 PM", thursday: "3:30 AM – 12:00 PM, 5:00 PM – 7:20 PM", friday: "3:30 AM – 12:00 PM, 5:00 PM – 7:20 PM", saturday: "3:30 AM – 12:00 PM, 5:00 PM – 7:20 PM", sunday: "3:30 AM – 12:00 PM, 5:00 PM – 7:20 PM" },
    rating: 4.9, reviewCount: 5632, isFeatured: true,
  },
  {
    name: "Kovalam Beach",
    shortDescription: "Kerala's most famous beach — three crescent-shaped coves with lighthouse views and Ayurvedic resorts.",
    description: "Kovalam is Kerala's most internationally renowned beach destination, comprising three adjoining crescent-shaped coves separated by rocky headlands. Lighthouse Beach, the most popular cove, is flanked by a picturesque 30-metre lighthouse that offers panoramic views of the coastline. The beach is famous for its strong waves (popular with surfers), world-class Ayurvedic massage centres, and seafood restaurants lining the shore. Eve's Beach is quieter and more suited for families. The second cove — Hawah (Hawa) Beach — is known for its vibrant nightlife.",
    state: "Kerala", district: "Thiruvananthapuram", city: "Kovalam",
    coordinates: { lat: 8.3988, lng: 76.9822 },
    category: "beach",
    tags: ["beach", "lighthouse", "ayurveda", "surfing", "kovalam", "seafood", "sunset"],
    coverImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200",
    images: [
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "Kovalam lighthouse beach", isPrimary: true },
    ],
    entryFee: 0,
    bestTimeToVisit: "October to March for swimming. November for the international beach festival.",
    nearbyAttractions: ["Vizhinjam Rock Cut Cave Temple", "Padmanabhaswamy Temple", "Varkala Beach"],
    amenities: ["Parking", "Lifeguards", "Ayurvedic Centres", "Beach Restaurants", "Surf Boards Rental"],
    activities: ["Swimming", "Surfing", "Ayurvedic Massage", "Lighthouse Tour", "Seafood Dining", "Sunset Watching"],
    travelTips: [
      "Swim only in the flagged zones — currents can be strong outside safe areas.",
      "Book Ayurvedic treatments at certified centres (avoid street touts).",
      "Take the lighthouse stairs for one of Kerala's best panoramic views.",
      "Bargain at the fish market stalls — prices are often inflated for tourists.",
    ],
    openingHours: { monday: "Open 24hrs", tuesday: "Open 24hrs", wednesday: "Open 24hrs", thursday: "Open 24hrs", friday: "Open 24hrs", saturday: "Open 24hrs", sunday: "Open 24hrs" },
    rating: 4.6, reviewCount: 2874, isFeatured: true,
  },
];

// ── Testimonials ──────────────────────────────────────────

const TESTIMONIALS = [
  {
    name: "Priya Sharma", location: "Mumbai",
    avatarInitials: "PS", avatarGradient: "from-pink-400 to-rose-500",
    text: "Planned our entire Rajasthan honeymoon through Destina — the itinerary builder is a game-changer. Every hotel and restaurant recommendation was spot on!",
    tripType: "Honeymoon · Rajasthan", rating: 5, isActive: true, order: 1,
  },
  {
    name: "Ananya Nair", location: "Chennai",
    avatarInitials: "AN", avatarGradient: "from-amber-400 to-orange-500",
    text: "Found all the pilgrimage sites in Tamil Nadu through Destina. The pilgrim route planner saved us hours of research. Highly recommended!",
    tripType: "Pilgrimage · Tamil Nadu", rating: 5, isActive: true, order: 2,
  },
  {
    name: "Rohan Verma", location: "Bangalore",
    avatarInitials: "RV", avatarGradient: "from-blue-500 to-indigo-600",
    text: "The Kerala backwaters trip I booked through Destina was absolutely magical. The houseboat was fully equipped and the crew was incredibly hospitable.",
    tripType: "Nature · Kerala", rating: 5, isActive: true, order: 3,
  },
  {
    name: "Sujatha Menon", location: "Kochi",
    avatarInitials: "SM", avatarGradient: "from-teal-400 to-cyan-500",
    text: "As a solo traveller, Destina gave me the confidence to plan a 10-day Kerala trip independently. The travel tips for each destination were invaluable.",
    tripType: "Solo · Kerala", rating: 5, isActive: true, order: 4,
  },
  {
    name: "Arjun Pillai", location: "Trivandrum",
    avatarInitials: "AP", avatarGradient: "from-green-400 to-emerald-500",
    text: "The Munnar itinerary I built on Destina was perfect. Covered all the top spots in 3 days with optimised routes. Saved us at least 4 hours of driving!",
    tripType: "Adventure · Munnar", rating: 5, isActive: true, order: 5,
  },
];

// ── Site stats ────────────────────────────────────────────

const SITE_STATS = [
  { key: "destinations", value: 500, label: "Destinations", icon: "🗺️" },
  { key: "states", value: 28, label: "States Covered", icon: "🏳️" },
  { key: "travellers", value: 10000, label: "Happy Travellers", icon: "😊" },
  { key: "rating", value: 4.8, label: "Average Rating", icon: "⭐" },
];

// ── Seeder ────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(MONGODB_URI!);
  console.log("Connected to MongoDB.");

  // ── Places ────────────────────────────────────────────
  let insertedCount = 0;
  const featuredIds: { placeId: mongoose.Types.ObjectId; priority: number; badge: string; badgeColor: string }[] = [];

  for (const data of KERALA_PLACES) {
    const slug = slugify(data.name);
    const location = geoPoint(data.coordinates.lat, data.coordinates.lng);
    const existing = await Place.findOne({ slug });
    if (existing) {
      console.log(`  ↻  Skipping existing: ${data.name}`);
      if (data.isFeatured) {
        featuredIds.push({ placeId: existing._id as mongoose.Types.ObjectId, priority: insertedCount, badge: data.category, badgeColor: "bg-blue-100 text-blue-700" });
      }
      continue;
    }
    const place = await Place.create({ ...data, slug, location });
    console.log(`  ✓  Inserted: ${data.name}`);
    insertedCount++;
    if (data.isFeatured) {
      featuredIds.push({ placeId: place._id as mongoose.Types.ObjectId, priority: 10 - featuredIds.length, badge: data.category, badgeColor: "bg-blue-100 text-blue-700" });
    }
  }

  // ── Featured places ────────────────────────────────────
  await FeaturedPlace.deleteMany({});
  if (featuredIds.length > 0) {
    await FeaturedPlace.insertMany(featuredIds.map((f) => ({ ...f, isActive: true })));
    console.log(`  ✓  ${featuredIds.length} featured places set.`);
  }

  // ── Testimonials ───────────────────────────────────────
  await Testimonial.deleteMany({});
  await Testimonial.insertMany(TESTIMONIALS);
  console.log(`  ✓  ${TESTIMONIALS.length} testimonials seeded.`);

  // ── Site stats ─────────────────────────────────────────
  for (const stat of SITE_STATS) {
    await SiteStats.findOneAndUpdate({ key: stat.key }, stat, { upsert: true });
  }
  console.log(`  ✓  Site stats upserted.`);

  console.log(`\n✅ Kerala seeder complete. Inserted ${insertedCount} new places.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
