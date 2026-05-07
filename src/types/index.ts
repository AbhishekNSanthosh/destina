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
  location?: { type: "Point"; coordinates: [number, number] };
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
  activities: string[];
  travelTips: string[];
  isActive: boolean;
  isFeatured: boolean;
  viewCount: number;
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
  blurDataUrl?: string;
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
  location?: { type: "Point"; coordinates: [number, number] };
  coordinates?: { lat: number; lng: number };
  vendorId?: string;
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
  location?: { type: "Point"; coordinates: [number, number] };
  coordinates?: { lat: number; lng: number };
  vendorId?: string;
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
  razorpayOrderId?: string;
  cancellationReason?: string;
  cancelledAt?: Date;
  refundAmount?: number;
  specialRequests?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed"
  | "expired";

export type PaymentStatus = "pending" | "paid" | "refunded" | "failed" | "partial_refund";

export interface IReview {
  _id: string;
  userId: string;
  userName: string;
  userPhoto: string | null;
  placeId: string;
  rating: number;
  title: string;
  body: string;
  images?: string[];
  helpful: number;
  helpfulVoters?: string[];
  isVerified: boolean;
  isModerated: boolean;
  isFlagged: boolean;
  flagCount: number;
  moderationStatus: "pending" | "approved" | "rejected";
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
  days: TripDay[];
  totalBudget: number;
  estimatedCost: number;
  isPublic: boolean;
  shareToken?: string;
  collaborators: string[];
  coverImage?: string;
  status: "draft" | "confirmed" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

export interface TripDay {
  day: number;
  date: Date;
  title: string;
  places: TripDayPlace[];
  notes?: string;
}

export interface TripDayPlace {
  placeId: string;
  placeName: string;
  placeImage?: string;
  order: number;
  duration?: string;
  activities: string[];
  notes?: string;
  hotelId?: string;
  restaurantIds?: string[];
}

// ─── Vendor types ─────────────────────────────────────────

export type VendorRequestStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "rejected";

export interface IVendorRequest {
  _id: string;
  userId: string;
  businessName: string;
  businessType: "hotel" | "restaurant" | "tour_operator" | "other";
  description: string;
  address: string;
  district: string;
  state: string;
  contactPhone: string;
  contactEmail: string;
  website?: string;
  documents: VendorDocument[];
  status: VendorRequestStatus;
  adminNote?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface VendorDocument {
  type: "gst" | "pan" | "aadhaar" | "business_license" | "other";
  url: string;
  name: string;
  uploadedAt: Date;
}

// ─── Homepage / Content types ─────────────────────────────

export interface IFeaturedPlace {
  _id: string;
  placeId: string;
  place?: IPlace;
  priority: number;
  badge?: string;
  badgeColor?: string;
  isActive: boolean;
  expiresAt?: Date;
  createdAt: Date;
}

export interface ISiteStats {
  _id: string;
  key: string;
  value: number;
  label: string;
  icon: string;
  updatedAt: Date;
}

export interface ITestimonial {
  _id: string;
  name: string;
  location: string;
  avatarInitials: string;
  avatarGradient: string;
  text: string;
  tripType: string;
  rating: number;
  isActive: boolean;
  order: number;
  createdAt: Date;
}

export interface ISearchHistory {
  _id: string;
  userId?: string;
  sessionId?: string;
  query: string;
  resultCount: number;
  filters?: Record<string, string>;
  createdAt: Date;
}

// ─── Search types ──────────────────────────────────────────

export interface SearchSuggestion {
  type: "place" | "district" | "category" | "tag";
  text: string;
  slug?: string;
  imageUrl?: string;
  count?: number;
}

export interface GeoSearchParams {
  lat: number;
  lng: number;
  radius?: number;
  type?: "place" | "hotel" | "restaurant";
  limit?: number;
}

export interface NearbyResult {
  _id: string;
  name: string;
  type: "place" | "hotel" | "restaurant";
  distance: number;
  coverImage?: string;
  images?: string[];
  rating: number;
  category?: PlaceCategory;
  slug?: string;
}

// ─── Audit / Security ──────────────────────────────────────

export type AuditAction =
  | "user.login"
  | "user.logout"
  | "user.role_change"
  | "booking.create"
  | "booking.cancel"
  | "review.create"
  | "review.flag"
  | "review.moderate"
  | "place.create"
  | "place.update"
  | "place.delete"
  | "vendor.apply"
  | "vendor.approve"
  | "vendor.reject"
  | "admin.action";

export interface IAuditLog {
  _id: string;
  action: AuditAction;
  userId?: string;
  targetId?: string;
  targetModel?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
}

// ─── Analytics types ───────────────────────────────────────

export interface AdminAnalytics {
  users: {
    total: number;
    newThisMonth: number;
    byRole: Record<string, number>;
  };
  places: {
    total: number;
    byCategory: Record<string, number>;
    byState: Record<string, number>;
    topRated: IPlace[];
  };
  bookings: {
    total: number;
    revenue: number;
    byStatus: Record<string, number>;
    thisMonth: number;
    revenueThisMonth: number;
    revenueGrowth: number;
    trend: Array<{ _id: { year: number; month: number }; count: number; revenue: number }>;
  };
  reviews: {
    total: number;
    pending: number;
    flagged: number;
    avgRating: number;
  };
  vendors: {
    total: number;
    pending: number;
    approved: number;
  };
  hotels: {
    total: number;
  };
}

// ─── API response wrapper ─────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Search / filter params ────────────────────────────────

export interface PlaceSearchParams {
  query?: string;
  state?: string;
  district?: string;
  category?: PlaceCategory;
  tags?: string[];
  lat?: number;
  lng?: number;
  radius?: number;
  page?: number;
  limit?: number;
  sortBy?: "rating" | "newest" | "name" | "distance" | "popular";
}

// ─── Session ───────────────────────────────────────────────

export interface SessionData {
  uid: string;
  email: string | null;
  role: UserRole;
  name: string;
  mongoId: string;
}

// ─── Cloudinary ────────────────────────────────────────────

export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  blur_data_url?: string;
}
