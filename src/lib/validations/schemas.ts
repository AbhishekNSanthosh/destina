import { z } from "zod";

// ── Auth ─────────────────────────────────────────────────────────────────────

export const LoginSchema = z.object({
  idToken: z.string().min(1, "ID token is required"),
});

export const RegisterSchema = z.object({
  idToken: z.string().min(1),
  name: z.string().min(2).max(120),
});

// ── Place ─────────────────────────────────────────────────────────────────────

export const CreatePlaceSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().min(20).max(5000),
  shortDescription: z.string().min(10).max(300),
  state: z.string().min(2).max(100),
  district: z.string().min(2).max(100),
  city: z.string().min(2).max(100),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  category: z.enum([
    "heritage","nature","adventure","religious","beach",
    "hill_station","wildlife","urban","cultural",
  ]),
  tags: z.array(z.string().max(50)).max(20).default([]),
  coverImage: z.string().url(),
  entryFee: z.number().min(0).nullable().default(null),
  bestTimeToVisit: z.string().max(200).optional(),
  amenities: z.array(z.string().max(100)).max(50).default([]),
});

export const PlaceSearchSchema = z.object({
  query: z.string().max(200).optional(),
  state: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  category: z
    .enum([
      "heritage","nature","adventure","religious","beach",
      "hill_station","wildlife","urban","cultural",
    ])
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sortBy: z.enum(["rating", "newest", "name"]).default("rating"),
});

// ── Booking ──────────────────────────────────────────────────────────────────

export const CreateBookingSchema = z
  .object({
    placeId: z.string().length(24, "Invalid place ID"),
    hotelId: z.string().length(24).optional(),
    checkIn: z.string().refine((d) => !isNaN(Date.parse(d)), "Invalid check-in date"),
    checkOut: z.string().refine((d) => !isNaN(Date.parse(d)), "Invalid check-out date"),
    guests: z.number().int().min(1).max(50),
    specialRequests: z.string().max(1000).optional(),
  })
  .refine(
    (d) => new Date(d.checkOut) > new Date(d.checkIn),
    { message: "Check-out must be after check-in", path: ["checkOut"] }
  );

// ── Review ───────────────────────────────────────────────────────────────────

export const CreateReviewSchema = z.object({
  placeId: z.string().length(24),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(200),
  body: z.string().min(10).max(3000),
});

// ── Hotel ─────────────────────────────────────────────────────────────────────

export const CreateHotelSchema = z.object({
  name: z.string().min(2).max(200),
  placeId: z.string().length(24, "Invalid place ID"),
  description: z.string().min(20).max(3000),
  address: z.string().min(5).max(500),
  starRating: z.number().int().min(1).max(5),
  pricePerNight: z.number().min(0),
  amenities: z.array(z.string().max(100)).max(50).default([]),
  images: z.array(z.string().url()).max(20).default([]),
  contactPhone: z.string().min(7).max(20),
  contactEmail: z.string().email().max(200),
  website: z.string().url().optional(),
});

export const HotelSearchSchema = z.object({
  placeId: z.string().length(24).optional(),
  minStars: z.coerce.number().int().min(1).max(5).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  query: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

// ── Restaurant ────────────────────────────────────────────────────────────────

export const CreateRestaurantSchema = z.object({
  name: z.string().min(2).max(200),
  placeId: z.string().length(24, "Invalid place ID"),
  description: z.string().min(20).max(3000),
  address: z.string().min(5).max(500),
  cuisine: z.array(z.string().max(100)).min(1).max(10),
  priceRange: z.enum(["budget", "mid", "fine", "luxury"]),
  images: z.array(z.string().url()).max(20).default([]),
  contactPhone: z.string().min(7).max(20),
  openingHours: z.string().max(200).default(""),
});

export const RestaurantSearchSchema = z.object({
  placeId: z.string().length(24).optional(),
  priceRange: z.enum(["budget", "mid", "fine", "luxury"]).optional(),
  query: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

// ── Admin ────────────────────────────────────────────────────────────────────

export const UpdateUserRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["user", "vendor", "admin"]),
});

// ── Shared helpers ────────────────────────────────────────────────────────────

export type CreatePlaceInput = z.infer<typeof CreatePlaceSchema>;
export type PlaceSearchInput = z.infer<typeof PlaceSearchSchema>;
export type CreateBookingInput = z.infer<typeof CreateBookingSchema>;
export type CreateReviewInput = z.infer<typeof CreateReviewSchema>;
export type CreateHotelInput = z.infer<typeof CreateHotelSchema>;
export type CreateRestaurantInput = z.infer<typeof CreateRestaurantSchema>;
