import * as fs from "fs";
import * as path from "path";
import mongoose, { Schema, model, models } from "mongoose";

// Load .env.local manually (no dotenv dependency needed)
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = val;
  }
}

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌  MONGODB_URI not set. Add it to .env.local");
  process.exit(1);
}

// Inline schema (avoids Next.js module resolution issues in standalone scripts)
const PlaceSchema = new Schema(
  {
    name: String,
    slug: { type: String, unique: true, lowercase: true },
    description: String,
    shortDescription: String,
    state: String,
    district: String,
    city: String,
    coordinates: { lat: Number, lng: Number },
    category: String,
    tags: [String],
    images: [{ url: String, caption: String, isPrimary: Boolean }],
    coverImage: String,
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    entryFee: { type: Number, default: null },
    openingHours: {
      monday: String, tuesday: String, wednesday: String,
      thursday: String, friday: String, saturday: String, sunday: String,
    },
    bestTimeToVisit: String,
    nearbyAttractions: [String],
    amenities: [String],
    isActive: { type: Boolean, default: true },
    createdBy: { type: String, default: "seed" },
  },
  { timestamps: true, versionKey: false }
);

const Place = models["Place"] ?? model("Place", PlaceSchema);

const ALL_DAY = "6:00 AM – 10:00 PM";
const SUNRISE_SUNSET = "Sunrise – Sunset";

const places = [
  {
    name: "Varanasi Ghats",
    slug: "varanasi-ghats",
    description:
      "Varanasi, one of the world's oldest living cities, sits on the banks of the sacred Ganges river. The ghats — a series of riverfront steps — are the soul of the city. Thousands of pilgrims gather daily for the evening Ganga Aarti, a mesmerising ritual of fire, chanting, and devotion. The city is a confluence of life and death, spirituality and chaos, ancient tradition and modern faith.",
    shortDescription: "The spiritual heart of India along the sacred Ganga river.",
    state: "Uttar Pradesh",
    district: "Varanasi",
    city: "Varanasi",
    coordinates: { lat: 25.3176, lng: 82.9739 },
    category: "religious",
    tags: ["pilgrimage", "ganges", "spiritual", "aarti", "hinduism"],
    coverImage: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800", caption: "Ganga Aarti at Dashashwamedh Ghat", isPrimary: true },
    ],
    rating: 4.9,
    reviewCount: 2840,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "October to March",
    nearbyAttractions: ["Sarnath", "Ramnagar Fort", "Kashi Vishwanath Temple"],
    amenities: ["Boat rides", "Puja services", "Guided tours", "Local guides"],
  },
  {
    name: "Andaman Islands",
    slug: "andaman-islands",
    description:
      "The Andaman and Nicobar Islands form a breathtaking archipelago of over 500 islands in the Bay of Bengal. Famous for pristine white-sand beaches, crystal-clear turquoise waters, and vibrant coral reefs, the islands offer world-class snorkelling, scuba diving, and sea kayaking. Radhanagar Beach on Havelock Island is consistently rated one of Asia's best beaches.",
    shortDescription: "Crystal-clear turquoise waters and pristine white-sand beaches.",
    state: "Andaman and Nicobar Islands",
    district: "South Andaman",
    city: "Port Blair",
    coordinates: { lat: 11.7401, lng: 92.6586 },
    category: "beach",
    tags: ["beach", "diving", "snorkelling", "islands", "coral"],
    coverImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800", caption: "Radhanagar Beach, Havelock Island", isPrimary: true },
    ],
    rating: 4.8,
    reviewCount: 1950,
    entryFee: null,
    openingHours: { monday: SUNRISE_SUNSET, tuesday: SUNRISE_SUNSET, wednesday: SUNRISE_SUNSET, thursday: SUNRISE_SUNSET, friday: SUNRISE_SUNSET, saturday: SUNRISE_SUNSET, sunday: SUNRISE_SUNSET },
    bestTimeToVisit: "October to May",
    nearbyAttractions: ["Cellular Jail", "Havelock Island", "Neil Island", "Baratang Island"],
    amenities: ["Scuba diving", "Snorkelling", "Glass-bottom boat", "Kayaking", "Water sports"],
  },
  {
    name: "Manali",
    slug: "manali",
    description:
      "Nestled in the Kullu Valley of Himachal Pradesh, Manali is one of India's most popular hill stations and adventure hubs. Snow-capped peaks surround the town year-round, and the nearby Rohtang Pass offers dramatic vistas of glaciers. River rafting on the Beas, paragliding, and skiing in winter make it a magnet for adventure seekers. The Old Manali area and the Hadimba Temple add a cultural and spiritual dimension.",
    shortDescription: "Snow-capped peaks, Rohtang Pass and thrilling river rafting.",
    state: "Himachal Pradesh",
    district: "Kullu",
    city: "Manali",
    coordinates: { lat: 32.2432, lng: 77.1892 },
    category: "adventure",
    tags: ["adventure", "snow", "trekking", "rafting", "paragliding", "himalaya"],
    coverImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "Snow-capped peaks near Manali", isPrimary: true },
    ],
    rating: 4.8,
    reviewCount: 3210,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "October to June",
    nearbyAttractions: ["Rohtang Pass", "Solang Valley", "Hadimba Temple", "Spiti Valley"],
    amenities: ["River rafting", "Skiing", "Paragliding", "Camping", "Trekking guides"],
  },
  {
    name: "Taj Mahal",
    slug: "taj-mahal",
    description:
      "The Taj Mahal is a UNESCO World Heritage Site and one of the Seven Wonders of the World. Built by Mughal Emperor Shah Jahan in memory of his beloved wife Mumtaz Mahal between 1632 and 1653, this ivory-white marble mausoleum stands as an eternal symbol of love. Its perfect symmetry, intricate inlay work with precious stones, and the reflection in the long pool make it one of the most photographed monuments on earth.",
    shortDescription: "One of the seven wonders of the world, a symbol of eternal love.",
    state: "Uttar Pradesh",
    district: "Agra",
    city: "Agra",
    coordinates: { lat: 27.1751, lng: 78.0421 },
    category: "heritage",
    tags: ["heritage", "mughal", "monument", "unesco", "marble", "wonder"],
    coverImage: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800", caption: "Taj Mahal at sunrise", isPrimary: true },
    ],
    rating: 4.9,
    reviewCount: 8750,
    entryFee: 50,
    openingHours: { monday: "Closed", tuesday: "6:00 AM – 6:30 PM", wednesday: "6:00 AM – 6:30 PM", thursday: "6:00 AM – 6:30 PM", friday: "6:00 AM – 6:30 PM", saturday: "6:00 AM – 6:30 PM", sunday: "6:00 AM – 6:30 PM" },
    bestTimeToVisit: "October to March",
    nearbyAttractions: ["Agra Fort", "Fatehpur Sikri", "Mehtab Bagh", "Itmad-ud-Daula"],
    amenities: ["Guided tours", "Moonlight viewing (select nights)", "Audio guides", "Accessibility ramps"],
  },
  {
    name: "Kerala Backwaters",
    slug: "kerala-backwaters",
    description:
      "The Kerala Backwaters are a network of interconnected canals, rivers, lakes, and inlets formed by more than 900 km of waterways. Alleppey (Alappuzha) is the gateway to this serene world of coconut-fringed canals, paddy fields, and traditional fishing villages. Houseboats — known as kettuvallams — offer an unforgettable overnight experience drifting through this tranquil landscape.",
    shortDescription: "Serene houseboat cruises through tranquil coconut-fringed canals.",
    state: "Kerala",
    district: "Alappuzha",
    city: "Alleppey",
    coordinates: { lat: 9.4981, lng: 76.3388 },
    category: "nature",
    tags: ["backwaters", "houseboat", "honeymoon", "canals", "kerala"],
    coverImage: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800", caption: "Houseboat on Kerala Backwaters", isPrimary: true },
    ],
    rating: 4.8,
    reviewCount: 2680,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "September to March",
    nearbyAttractions: ["Kumarakom", "Vembanad Lake", "Marari Beach", "Ambalapuzha Temple"],
    amenities: ["Houseboat stays", "Canoe rides", "Fishing", "Ayurvedic spa", "Bird watching"],
  },
  {
    name: "Jim Corbett National Park",
    slug: "jim-corbett-national-park",
    description:
      "Jim Corbett National Park, established in 1936, is India's oldest national park and a premier tiger reserve. Located in the foothills of the Himalayas in Uttarakhand, it is home to over 200 Bengal tigers, Asian elephants, leopards, sloth bears, and over 600 species of birds. Jeep and elephant safaris through the Dhikala, Bijrani, and Jhirna zones offer incredible wildlife encounters.",
    shortDescription: "India's oldest national park, home to Bengal tigers and elephants.",
    state: "Uttarakhand",
    district: "Nainital",
    city: "Ramnagar",
    coordinates: { lat: 29.5300, lng: 78.7747 },
    category: "wildlife",
    tags: ["wildlife", "tigers", "safari", "national-park", "jungle", "birds"],
    coverImage: "https://images.unsplash.com/photo-1550358864-518f202c02ba?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1550358864-518f202c02ba?w=800", caption: "Bengal tiger in Jim Corbett", isPrimary: true },
    ],
    rating: 4.7,
    reviewCount: 1820,
    entryFee: 150,
    openingHours: { monday: "6:00 AM – 3:00 PM", tuesday: "6:00 AM – 3:00 PM", wednesday: "6:00 AM – 3:00 PM", thursday: "6:00 AM – 3:00 PM", friday: "6:00 AM – 3:00 PM", saturday: "6:00 AM – 3:00 PM", sunday: "6:00 AM – 3:00 PM" },
    bestTimeToVisit: "November to June",
    nearbyAttractions: ["Nainital", "Ranikhet", "Corbett Waterfall", "Garjia Devi Temple"],
    amenities: ["Jeep safari", "Elephant safari", "Forest lodge", "Bird watching tours", "Nature walks"],
  },
  {
    name: "Leh – Ladakh",
    slug: "leh-ladakh",
    description:
      "Ladakh, perched at altitudes of 3,000–5,400 metres in the trans-Himalayan region of Jammu & Kashmir, is a land of stark, otherworldly beauty. Magnetic Hill, Pangong Tso Lake, the Zanskar Valley, and ancient Buddhist monasteries at Thiksey and Hemis draw both adventure seekers and spiritual travellers. The region's dramatic landscape — barren mountains, turquoise lakes, and fluttering prayer flags — is unlike anywhere else in India.",
    shortDescription: "Dramatic high-altitude deserts, turquoise lakes and ancient monasteries.",
    state: "Ladakh",
    district: "Leh",
    city: "Leh",
    coordinates: { lat: 34.1526, lng: 77.5771 },
    category: "adventure",
    tags: ["adventure", "himalaya", "lakes", "monastery", "biking", "trekking"],
    coverImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "Pangong Tso Lake, Ladakh", isPrimary: true },
    ],
    rating: 4.9,
    reviewCount: 4120,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "June to September",
    nearbyAttractions: ["Pangong Tso", "Nubra Valley", "Thiksey Monastery", "Zanskar Valley"],
    amenities: ["Bike rentals", "Camping", "Trekking guides", "Monastery visits", "High-altitude acclimatisation"],
  },
  {
    name: "Goa Beaches",
    slug: "goa-beaches",
    description:
      "Goa, India's smallest state, is renowned for its vibrant beach culture, Portuguese colonial heritage, and lively nightlife. From the party scene at Baga and Calangute in North Goa to the serene shores of Palolem and Agonda in the south, the state offers a beach for every mood. The historic churches of Old Goa, the spice plantations, and the Dudhsagar waterfalls add rich cultural layers beyond the beaches.",
    shortDescription: "Vibrant beaches, Portuguese heritage and sun-kissed coastal life.",
    state: "Goa",
    district: "North Goa",
    city: "Panaji",
    coordinates: { lat: 15.2993, lng: 74.1240 },
    category: "beach",
    tags: ["beach", "party", "water-sports", "nightlife", "heritage"],
    coverImage: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800", caption: "Sunset at Baga Beach, Goa", isPrimary: true },
    ],
    rating: 4.7,
    reviewCount: 5430,
    entryFee: null,
    openingHours: { monday: SUNRISE_SUNSET, tuesday: SUNRISE_SUNSET, wednesday: SUNRISE_SUNSET, thursday: SUNRISE_SUNSET, friday: SUNRISE_SUNSET, saturday: SUNRISE_SUNSET, sunday: SUNRISE_SUNSET },
    bestTimeToVisit: "November to February",
    nearbyAttractions: ["Dudhsagar Falls", "Old Goa Churches", "Spice Plantation", "Anjuna Flea Market"],
    amenities: ["Water sports", "Scuba diving", "Beach shacks", "Nightlife", "Heritage walks"],
  },
  {
    name: "Jaipur – Pink City",
    slug: "jaipur-pink-city",
    description:
      "Jaipur, the capital of Rajasthan and the first planned city of India, is known as the Pink City for its rose-coloured buildings. The Amber Fort, a magnificent hilltop palace, offers breathtaking views and elephant rides. The Hawa Mahal — Palace of Winds — with its 953 small windows, is the city's most iconic landmark. The vibrant bazaars sell everything from precious gems to block-printed textiles and camel-leather goods.",
    shortDescription: "India's Pink City — forts, palaces and vibrant Rajasthani bazaars.",
    state: "Rajasthan",
    district: "Jaipur",
    city: "Jaipur",
    coordinates: { lat: 26.9124, lng: 75.7873 },
    category: "heritage",
    tags: ["heritage", "rajasthan", "fort", "palace", "bazaar", "pink-city"],
    coverImage: "https://images.unsplash.com/photo-1477587458883-47145ed4545e?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1477587458883-47145ed4545e?w=800", caption: "Amber Fort, Jaipur", isPrimary: true },
    ],
    rating: 4.8,
    reviewCount: 6120,
    entryFee: 100,
    openingHours: { monday: "9:00 AM – 5:00 PM", tuesday: "9:00 AM – 5:00 PM", wednesday: "9:00 AM – 5:00 PM", thursday: "9:00 AM – 5:00 PM", friday: "9:00 AM – 5:00 PM", saturday: "9:00 AM – 5:00 PM", sunday: "9:00 AM – 5:00 PM" },
    bestTimeToVisit: "October to March",
    nearbyAttractions: ["Amber Fort", "Hawa Mahal", "City Palace", "Jantar Mantar"],
    amenities: ["Elephant rides (Amber Fort)", "Guided heritage walks", "Camel rides", "Cooking classes", "Shopping"],
  },
  {
    name: "Hampi",
    slug: "hampi",
    description:
      "Hampi, a UNESCO World Heritage Site in Karnataka, is a surreal landscape of giant boulders, temple ruins, and banana plantations spread across 26 sq km. Once the capital of the Vijayanagara Empire — one of the greatest Hindu kingdoms in history — it flourished in the 14th–16th centuries. The Virupaksha Temple, Vittala Temple with its famous Stone Chariot, and Lotus Mahal are among over 1,600 surviving monuments.",
    shortDescription: "Ruins of the mighty Vijayanagara Empire amid a boulder-strewn landscape.",
    state: "Karnataka",
    district: "Vijayanagara",
    city: "Hampi",
    coordinates: { lat: 15.3350, lng: 76.4600 },
    category: "heritage",
    tags: ["heritage", "ruins", "unesco", "temple", "vijayanagara", "boulders"],
    coverImage: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", caption: "Stone Chariot at Vittala Temple", isPrimary: true },
    ],
    rating: 4.7,
    reviewCount: 2340,
    entryFee: 30,
    openingHours: { monday: "6:00 AM – 6:00 PM", tuesday: "6:00 AM – 6:00 PM", wednesday: "6:00 AM – 6:00 PM", thursday: "6:00 AM – 6:00 PM", friday: "6:00 AM – 6:00 PM", saturday: "6:00 AM – 6:00 PM", sunday: "6:00 AM – 6:00 PM" },
    bestTimeToVisit: "October to February",
    nearbyAttractions: ["Virupaksha Temple", "Vittala Temple", "Lotus Mahal", "Tungabhadra Dam"],
    amenities: ["Coracle rides", "Cycling tours", "Guided heritage walks", "Rock climbing"],
  },
  {
    name: "Shimla",
    slug: "shimla",
    description:
      "Shimla, the capital of Himachal Pradesh, was the summer capital of British India. Perched at 2,200 metres, its colonial architecture — the Viceregal Lodge, Christ Church, and the Mall Road — evokes a bygone era. The Kalka–Shimla narrow-gauge railway, a UNESCO World Heritage Site, winds through 102 tunnels and 864 bridges. In winter, the town transforms into a snow-dusted wonderland perfect for skiing at Kufri.",
    shortDescription: "Queen of hill stations with colonial charm and Himalayan snow.",
    state: "Himachal Pradesh",
    district: "Shimla",
    city: "Shimla",
    coordinates: { lat: 31.1048, lng: 77.1734 },
    category: "hill_station",
    tags: ["hill-station", "colonial", "snow", "heritage", "railway", "skiing"],
    coverImage: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800", caption: "Shimla Mall Road in winter", isPrimary: true },
    ],
    rating: 4.6,
    reviewCount: 3870,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "October to June",
    nearbyAttractions: ["Kufri", "Naldehra", "Chail", "Jakhu Temple"],
    amenities: ["Skiing (Kufri)", "Cable car", "Heritage walks", "Toy train rides", "Ice skating"],
  },
  {
    name: "Rishikesh",
    slug: "rishikesh",
    description:
      "Rishikesh, the Yoga Capital of the World, sits at the foothills of the Himalayas where the Ganges descends from the mountains onto the plains. A sacred pilgrimage city, it is also the adventure capital of North India — offering white-water rafting, cliff jumping, bungee jumping, and trekking to Valley of Flowers and Kedarnath. Laxman Jhula and Ram Jhula suspension bridges over the Ganges are the town's iconic landmarks.",
    shortDescription: "Yoga capital of the world with white-water rafting on the Ganges.",
    state: "Uttarakhand",
    district: "Tehri Garhwal",
    city: "Rishikesh",
    coordinates: { lat: 30.0869, lng: 78.2676 },
    category: "adventure",
    tags: ["yoga", "rafting", "adventure", "spiritual", "ganges", "bungee"],
    coverImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800", caption: "River rafting in Rishikesh", isPrimary: true },
    ],
    rating: 4.8,
    reviewCount: 4250,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "September to November, February to May",
    nearbyAttractions: ["Laxman Jhula", "Beatles Ashram", "Neelkanth Mahadev", "Valley of Flowers"],
    amenities: ["White-water rafting", "Bungee jumping", "Yoga retreats", "Camping", "Cliff jumping"],
  },
  {
    name: "Darjeeling",
    slug: "darjeeling",
    description:
      "Darjeeling, the Queen of Hills in West Bengal, is famous worldwide for its tea gardens, the Darjeeling Himalayan Railway — the Toy Train — and panoramic views of the Kanchenjunga massif. Tiger Hill offers a spectacular sunrise over the third-highest peak on earth. The town's colonial-era Planters' Club, the Japanese Peace Pagoda, and the Himalayan Mountaineering Institute add further depth to its character.",
    shortDescription: "Toy train, tea gardens and sunrise over Kanchenjunga.",
    state: "West Bengal",
    district: "Darjeeling",
    city: "Darjeeling",
    coordinates: { lat: 27.0360, lng: 88.2627 },
    category: "hill_station",
    tags: ["hill-station", "tea", "toy-train", "sunrise", "himalaya", "colonial"],
    coverImage: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", caption: "Darjeeling Toy Train", isPrimary: true },
    ],
    rating: 4.7,
    reviewCount: 2960,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "March to May, September to November",
    nearbyAttractions: ["Tiger Hill", "Happy Valley Tea Estate", "Batasia Loop", "Mirik"],
    amenities: ["Toy train rides", "Tea estate tours", "Trekking", "Sunrise viewpoints"],
  },
  {
    name: "Kanyakumari",
    slug: "kanyakumari",
    description:
      "Kanyakumari is the southernmost tip of mainland India, where the Arabian Sea, the Bay of Bengal, and the Indian Ocean converge. The sunrise and sunset here — viewed simultaneously from the same vantage point — are legendary. The Vivekananda Rock Memorial and the 133-foot Thiruvalluvar Statue stand on two small islands offshore, accessible by ferry. The Kumari Amman Temple, dedicated to the virgin goddess, is one of the most sacred sites in South India.",
    shortDescription: "India's land's end — where three oceans meet and the sun sets on the sea.",
    state: "Tamil Nadu",
    district: "Kanyakumari",
    city: "Kanyakumari",
    coordinates: { lat: 8.0883, lng: 77.5385 },
    category: "religious",
    tags: ["pilgrimage", "sunrise", "ocean", "temple", "landmark", "southernmost"],
    coverImage: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800", caption: "Vivekananda Rock Memorial at sunrise", isPrimary: true },
    ],
    rating: 4.7,
    reviewCount: 3140,
    entryFee: 20,
    openingHours: { monday: "4:00 AM – 8:00 PM", tuesday: "4:00 AM – 8:00 PM", wednesday: "4:00 AM – 8:00 PM", thursday: "4:00 AM – 8:00 PM", friday: "4:00 AM – 8:00 PM", saturday: "4:00 AM – 8:00 PM", sunday: "4:00 AM – 8:00 PM" },
    bestTimeToVisit: "October to March",
    nearbyAttractions: ["Vivekananda Rock", "Thiruvalluvar Statue", "Kumari Amman Temple", "Padmanabhapuram Palace"],
    amenities: ["Sunrise/sunset viewing", "Ferry to rock memorial", "Pilgrimage facilities", "Beach walks"],
  },
  {
    name: "Munnar Tea Gardens",
    slug: "munnar-tea-gardens",
    description:
      "Munnar, situated at 1,600 metres in the Western Ghats of Kerala, is a breathtaking landscape of rolling hills carpeted with emerald-green tea plantations. The misty valleys, waterfalls, and pristine lakes make it one of South India's most romantic getaways. The Eravikulam National Park, home to the endangered Nilgiri Tahr mountain goat and the rare Neelakurinji flower (blooms once in 12 years), add ecological significance.",
    shortDescription: "Endless emerald tea hills, mist-covered valleys and Nilgiri Tahr.",
    state: "Kerala",
    district: "Idukki",
    city: "Munnar",
    coordinates: { lat: 10.0889, lng: 77.0595 },
    category: "nature",
    tags: ["tea-garden", "nature", "hill-station", "wildlife", "honeymoon", "western-ghats"],
    coverImage: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800", caption: "Tea plantations in Munnar", isPrimary: true },
    ],
    rating: 4.8,
    reviewCount: 2780,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "September to May",
    nearbyAttractions: ["Eravikulam National Park", "Mattupetty Dam", "Echo Point", "Attukad Waterfalls"],
    amenities: ["Tea factory tours", "Trekking", "Wildlife safari", "Boating", "Spice garden visits"],
  },
  {
    name: "Ranthambore National Park",
    slug: "ranthambore-national-park",
    description:
      "Ranthambore National Park in Rajasthan is one of the best places in India to spot the Royal Bengal Tiger in the wild. The park's backdrop — the 10th-century Ranthambore Fort perched on a rocky outcrop — makes it visually distinctive among Indian reserves. The park covers 1,334 sq km of dry deciduous forest, lakes, and gorges. Besides tigers, it shelters leopards, sloth bears, crocodiles, and over 300 species of birds.",
    shortDescription: "India's finest tiger reserve beneath a 10th-century Rajput fort.",
    state: "Rajasthan",
    district: "Sawai Madhopur",
    city: "Sawai Madhopur",
    coordinates: { lat: 26.0173, lng: 76.5026 },
    category: "wildlife",
    tags: ["wildlife", "tigers", "safari", "fort", "rajasthan", "national-park"],
    coverImage: "https://images.unsplash.com/photo-1550358864-518f202c02ba?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1550358864-518f202c02ba?w=800", caption: "Tiger in Ranthambore", isPrimary: true },
    ],
    rating: 4.7,
    reviewCount: 1640,
    entryFee: 200,
    openingHours: { monday: "6:00 AM – 3:30 PM", tuesday: "6:00 AM – 3:30 PM", wednesday: "6:00 AM – 3:30 PM", thursday: "6:00 AM – 3:30 PM", friday: "6:00 AM – 3:30 PM", saturday: "6:00 AM – 3:30 PM", sunday: "6:00 AM – 3:30 PM" },
    bestTimeToVisit: "October to June",
    nearbyAttractions: ["Ranthambore Fort", "Padam Lake", "Kachida Valley", "Jogi Mahal"],
    amenities: ["Jeep safari", "Canter safari", "Naturalist guides", "Photography tours"],
  },
  {
    name: "Mysore Palace",
    slug: "mysore-palace",
    description:
      "Mysore Palace, officially known as Mysuru Palace, is one of the most visited monuments in India, second only to the Taj Mahal. The Indo-Saracenic structure was built in 1912 for the Wadiyar dynasty. Every Sunday evening and during the Dasara festival in October, the palace is illuminated with nearly 100,000 light bulbs, creating a magical spectacle. The Chamundeshwari Temple on Chamundi Hill overlooks the city.",
    shortDescription: "South India's grandest royal palace, ablaze with 100,000 lights.",
    state: "Karnataka",
    district: "Mysuru",
    city: "Mysore",
    coordinates: { lat: 12.3052, lng: 76.6552 },
    category: "heritage",
    tags: ["heritage", "palace", "royal", "dasara", "karnataka", "architecture"],
    coverImage: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800", caption: "Mysore Palace illuminated", isPrimary: true },
    ],
    rating: 4.8,
    reviewCount: 4560,
    entryFee: 70,
    openingHours: { monday: "10:00 AM – 5:30 PM", tuesday: "10:00 AM – 5:30 PM", wednesday: "10:00 AM – 5:30 PM", thursday: "10:00 AM – 5:30 PM", friday: "10:00 AM – 5:30 PM", saturday: "10:00 AM – 5:30 PM", sunday: "10:00 AM – 5:30 PM" },
    bestTimeToVisit: "October (Dasara festival), November to February",
    nearbyAttractions: ["Chamundi Hill", "Brindavan Gardens", "Nagarhole National Park", "Coorg"],
    amenities: ["Guided palace tours", "Light show (Sunday evenings)", "Elephant rides (Dasara)", "Audio guides"],
  },
  {
    name: "Valley of Flowers",
    slug: "valley-of-flowers",
    description:
      "The Valley of Flowers National Park, a UNESCO World Heritage Site in Uttarakhand's Chamoli district, is a high-altitude Himalayan valley renowned for its meadows of endemic alpine flowers. The valley blooms spectacularly from July to September with over 500 species of wildflowers — including Brahmakamal, blue poppy, and cobra lily — against a backdrop of snow-covered peaks. It is accessible only on foot via a 17 km trek from Govindghat.",
    shortDescription: "A Himalayan meadow of 500+ wildflower species, blooming in monsoon.",
    state: "Uttarakhand",
    district: "Chamoli",
    city: "Joshimath",
    coordinates: { lat: 30.7283, lng: 79.6050 },
    category: "nature",
    tags: ["nature", "flowers", "trekking", "unesco", "himalaya", "biodiversity"],
    coverImage: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=800", caption: "Wildflowers in the Valley of Flowers", isPrimary: true },
    ],
    rating: 4.9,
    reviewCount: 1230,
    entryFee: 150,
    openingHours: { monday: SUNRISE_SUNSET, tuesday: SUNRISE_SUNSET, wednesday: SUNRISE_SUNSET, thursday: SUNRISE_SUNSET, friday: SUNRISE_SUNSET, saturday: SUNRISE_SUNSET, sunday: SUNRISE_SUNSET },
    bestTimeToVisit: "July to September",
    nearbyAttractions: ["Hemkund Sahib", "Badrinath Temple", "Auli Ski Resort", "Gorson Bugyal"],
    amenities: ["Guided treks", "Photography tours", "Camping at base (Ghangaria)", "Botanical garden"],
  },
  {
    name: "Coorg – Scotland of India",
    slug: "coorg-scotland-of-india",
    description:
      "Coorg (Kodagu) in Karnataka's Western Ghats is a misty highland district blanketed in coffee plantations, dense shola forests, and cascading waterfalls. Known as the Scotland of India, it is home to the Kodava people, a warrior community with a rich martial tradition. Abbey Falls and Irupu Falls thunder through the forest, while Raja's Seat offers sweeping valley views. The Nagarhole Tiger Reserve borders the district.",
    shortDescription: "Coffee-scented hills, waterfalls and the warrior Kodava culture.",
    state: "Karnataka",
    district: "Kodagu",
    city: "Madikeri",
    coordinates: { lat: 12.4244, lng: 75.7382 },
    category: "nature",
    tags: ["nature", "coffee", "waterfalls", "trekking", "wildlife", "hill-station"],
    coverImage: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800", caption: "Coffee plantation in Coorg", isPrimary: true },
    ],
    rating: 4.7,
    reviewCount: 2190,
    entryFee: null,
    openingHours: { monday: ALL_DAY, tuesday: ALL_DAY, wednesday: ALL_DAY, thursday: ALL_DAY, friday: ALL_DAY, saturday: ALL_DAY, sunday: ALL_DAY },
    bestTimeToVisit: "October to March",
    nearbyAttractions: ["Abbey Falls", "Nagarhole National Park", "Talakaveri", "Dubare Elephant Camp"],
    amenities: ["Coffee plantation stays", "Elephant safari", "White-water rafting", "Trekking", "Bird watching"],
  },
  {
    name: "Agra Fort",
    slug: "agra-fort",
    description:
      "Agra Fort, a UNESCO World Heritage Site built by the Mughal Emperor Akbar in 1565, is a colossal red sandstone citadel that served as the main residence of the Mughal emperors until 1638. Within its massive walls lie palaces, mosques, audience halls, and gardens. The Diwan-i-Khas, Jahangir's Palace, and the Khas Mahal are highlights. From Shah Jahan's prison chamber, you can see the Taj Mahal in the distance.",
    shortDescription: "Akbar's red-sandstone citadel with a distant view of the Taj Mahal.",
    state: "Uttar Pradesh",
    district: "Agra",
    city: "Agra",
    coordinates: { lat: 27.1795, lng: 78.0211 },
    category: "heritage",
    tags: ["heritage", "mughal", "fort", "unesco", "architecture", "akbar"],
    coverImage: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800",
    images: [
      { url: "https://images.unsplash.com/photo-1548013146-72479768bada?w=800", caption: "Agra Fort exterior", isPrimary: true },
    ],
    rating: 4.6,
    reviewCount: 3890,
    entryFee: 50,
    openingHours: { monday: "6:00 AM – 6:00 PM", tuesday: "6:00 AM – 6:00 PM", wednesday: "6:00 AM – 6:00 PM", thursday: "6:00 AM – 6:00 PM", friday: "6:00 AM – 6:00 PM", saturday: "6:00 AM – 6:00 PM", sunday: "6:00 AM – 6:00 PM" },
    bestTimeToVisit: "October to March",
    nearbyAttractions: ["Taj Mahal", "Fatehpur Sikri", "Mehtab Bagh", "Itmad-ud-Daula"],
    amenities: ["Guided tours", "Audio guides", "Accessibility ramps", "Sound & Light show (evenings)"],
  },
];

async function seed() {
  console.log("🌱  Connecting to MongoDB…");
  await mongoose.connect(MONGODB_URI!);
  console.log("✅  Connected.");

  let inserted = 0;
  let skipped = 0;

  for (const data of places) {
    const exists = await Place.findOne({ slug: data.slug });
    if (exists) {
      console.log(`⏭️   Skipped (already exists): ${data.name}`);
      skipped++;
      continue;
    }
    await Place.create({ ...data });
    console.log(`✅  Inserted: ${data.name}`);
    inserted++;
  }

  console.log(`\n🎉  Done — ${inserted} inserted, ${skipped} skipped.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
