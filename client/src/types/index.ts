export interface User {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  phone?: string;
  city?: string;
}

export interface Destination {
  _id: string;
  name: string;
  slug: string;
  country: string;
  city?: string;
  region: "domestic" | "international";
  tagline?: string;
  description: string;
  image: string;
  gallery?: string[];
  startingPrice: number;
  popularity: number;
  bestSeason?: string;
  highlights?: string[];
  featured?: boolean;
  packagesCount?: number;
}

export interface ItineraryItem {
  day: number;
  title: string;
  description: string;
  meals?: string;
  stay?: string;
}

export interface TourPackage {
  _id: string;
  title: string;
  slug: string;
  destination?: Destination | string;
  locationLabel: string;
  category: "adventure" | "honeymoon" | "family" | "luxury" | "cultural" | "beach";
  region: "domestic" | "international";
  price: number;
  discountPrice?: number;
  durationDays: number;
  durationNights: number;
  difficulty: "easy" | "moderate" | "challenging";
  maxGroupSize: number;
  availableSpots: number;
  rating: number;
  reviewsCount: number;
  coverImage: string;
  gallery?: string[];
  summary: string;
  overview: string;
  itinerary: ItineraryItem[];
  included: string[];
  excluded: string[];
  hotelInfo?: {
    name?: string;
    stars?: number;
    description?: string;
  };
  departureDates: string[];
  featured?: boolean;
  bestSeller?: boolean;
}

export interface Booking {
  _id: string;
  bookingRef: string;
  user?: { _id: string; name: string; email: string } | string;
  package: Partial<TourPackage>;
  departureDate: string;
  travellers: number;
  guestDetails: {
    fullName: string;
    email: string;
    phone: string;
    city?: string;
  };
  addOns: { label: string; price: number }[];
  specialRequests?: string;
  couponCode?: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  paymentStatus: "unpaid" | "paid" | "refunded";
  createdAt: string;
}

export interface Review {
  _id: string;
  package: string | { _id: string; title: string };
  user: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  category: string;
  readTime: string;
  tags: string[];
  createdAt: string;
}

export interface Enquiry {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "new" | "in_progress" | "resolved";
  createdAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  description?: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minSpend: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
}

export interface AdminStats {
  kpis: {
    totalRevenue: number;
    totalBookings: number;
    totalCustomers: number;
    totalPackages: number;
    totalDestinations: number;
    openEnquiries: number;
  };
  bookingsByCategory: { name: string; value: number }[];
  revenueTrend: { month: string; revenue: number; bookings: number }[];
  recentBookings: Booking[];
}
