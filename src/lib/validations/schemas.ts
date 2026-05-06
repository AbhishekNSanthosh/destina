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
    checkIn: z.string().datetime(),
    checkOut: z.string().datetime(),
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
