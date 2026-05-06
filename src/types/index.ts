// ============================================================
// Core domain types for Destina
// ============================================================

export type UserRole = "user" | "vendor" | "admin";
export type AuthProvider =
  | "google"
  | "email"
  | "phone"
  | "github"
  | "facebook"
  | "anonymous";

export interface IUser {
  _id: string;
  firebaseUID: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  photoURL: string | null;
  role: UserRole;
  provider: AuthProvider;
  emailVerified: boolean;
  isAnonymous: boolean;
  isDisabled: boolean;
  lastLoginAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPlace {
  _id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  state: string;
  district: string;
  city: string;
  coordinates: { lat: number; lng: number };
  category: PlaceCategory;
  tags: string[];
  images: PlaceImage[];
  coverImage: string;
  rating: number;
  reviewCount: number;
  entryFee: number | null;
  openingHours: OpeningHours;
  bestTimeToVisit: string;
  nearbyAttractions: string[];
  amenities: string[];
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export type PlaceCategory =
  | "heritage"
  | "nature"
  | "adventure"
  | "religious"
  | "beach"
  | "hill_station"
  | "wildlife"
  | "urban"
  | "cultural";

export interface PlaceImage {
  url: string;
  caption: string;
  isPrimary: boolean;
}

export interface OpeningHours {
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

export interface IHotel {
  _id: string;
  name: string;
  placeId: string;
  description: string;
  address: string;
  starRating: number;
  pricePerNight: number;
  amenities: string[];
  images: string[];
  contactPhone: string;
  contactEmail: string;
  website?: string;
  rating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Date;
}

export interface IRestaurant {
  _id: string;
  name: string;
  placeId: string;
  description: string;
  address: string;
  cuisine: string[];
  priceRange: "budget" | "mid" | "fine" | "luxury";
  images: string[];
  contactPhone: string;
  rating: number;
  reviewCount: number;
  openingHours: string;
  isActive: boolean;
  createdAt: Date;
}

export interface IBooking {
  _id: string;
  userId: string;
  placeId: string;
  hotelId?: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  specialRequests?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed";
export type PaymentStatus = "pending" | "paid" | "refunded" | "failed";

export interface IReview {
  _id: string;
  userId: string;
  placeId: string;
  rating: number;
  title: string;
  body: string;
  images?: string[];
  helpful: number;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITripPlan {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  places: TripDay[];
  totalBudget: number;
  isPublic: boolean;
  createdAt: Date;
}

export interface TripDay {
  day: number;
  date: Date;
  placeId: string;
  placeName: string;
  activities: string[];
  notes?: string;
}

// API response wrapper
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Search / filter params
export interface PlaceSearchParams {
  query?: string;
  state?: string;
  district?: string;
  category?: PlaceCategory;
  page?: number;
  limit?: number;
  sortBy?: "rating" | "newest" | "name";
}

// Auth session stored in cookie
export interface SessionData {
  uid: string;
  email: string | null;
  role: UserRole;
  name: string;
  mongoId: string;
}
