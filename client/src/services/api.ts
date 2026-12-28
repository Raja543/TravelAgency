import { useAuthStore } from "../store/authStore";
import type {
  AdminStats,
  BlogPost,
  Booking,
  Coupon,
  Destination,
  Enquiry,
  Review,
  TourPackage,
  User,
} from "../types";

const API_BASE = "/api";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  register: (body: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
  }) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateProfile: (body: { name: string; phone?: string; city?: string }) =>
    request<{ user: User }>("/auth/me", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  // Destinations
  getDestinations: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<Destination[]>(`/destinations${qs ? `?${qs}` : ""}`);
  },
  createDestination: (body: Partial<Destination>) =>
    request<Destination>("/destinations", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateDestination: (id: string, body: Partial<Destination>) =>
    request<Destination>(`/destinations/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deleteDestination: (id: string) =>
    request<{ message: string }>(`/destinations/${id}`, { method: "DELETE" }),

  // Packages
  getPackages: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<TourPackage[]>(`/packages${qs ? `?${qs}` : ""}`);
  },
  getPackage: (slugOrId: string) =>
    request<TourPackage>(`/packages/${slugOrId}`),
  createPackage: (body: Partial<TourPackage>) =>
    request<TourPackage>("/packages", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updatePackage: (id: string, body: Partial<TourPackage>) =>
    request<TourPackage>(`/packages/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deletePackage: (id: string) =>
    request<{ message: string }>(`/packages/${id}`, { method: "DELETE" }),

  // Bookings
  createBooking: (body: Record<string, unknown>) =>
    request<{ booking: Booking; payment: { transactionId: string } }>(
      "/bookings",
      { method: "POST", body: JSON.stringify(body) }
    ),
  createRazorpayOrder: (body: {
    packageId: string;
    travellers: number;
    addOns: { label: string; price: number }[];
    couponCode?: string;
  }) =>
    request<{
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
      totalAmount: number;
    }>("/payments/create-order", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  verifyRazorpayPayment: (body: Record<string, unknown>) =>
    request<{ booking: Booking; payment: { transactionId: string } }>(
      "/payments/verify",
      { method: "POST", body: JSON.stringify(body) }
    ),
  getMyBookings: () => request<Booking[]>("/bookings/mine"),
  getAllBookings: () => request<Booking[]>("/bookings"),
  cancelBooking: (id: string) =>
    request<Booking>(`/bookings/${id}/cancel`, { method: "PATCH" }),
  updateBookingStatus: (id: string, status: string) =>
    request<Booking>(`/bookings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Wishlist
  getWishlist: () => request<TourPackage[]>("/wishlist"),
  toggleWishlist: (packageId: string) =>
    request<{ saved: boolean }>("/wishlist/toggle", {
      method: "POST",
      body: JSON.stringify({ packageId }),
    }),

  // Reviews
  getPackageReviews: (packageId: string) =>
    request<Review[]>(`/reviews/package/${packageId}`),
  getAllReviews: () => request<Review[]>("/reviews"),
  createReview: (body: { packageId: string; rating: number; comment: string }) =>
    request<Review>("/reviews", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteReview: (id: string) =>
    request<{ message: string }>(`/reviews/${id}`, { method: "DELETE" }),

  // Coupons
  validateCoupon: (code: string, subtotal: number) =>
    request<{ coupon: Coupon; discountAmount: number }>("/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code, subtotal }),
    }),
  getCoupons: () => request<Coupon[]>("/coupons"),
  createCoupon: (body: Partial<Coupon>) =>
    request<Coupon>("/coupons", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  toggleCoupon: (id: string, active: boolean) =>
    request<Coupon>(`/coupons/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ active }),
    }),
  deleteCoupon: (id: string) =>
    request<{ message: string }>(`/coupons/${id}`, { method: "DELETE" }),

  // Enquiries
  createEnquiry: (body: Record<string, string>) =>
    request<Enquiry>("/enquiries", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getEnquiries: () => request<Enquiry[]>("/enquiries"),
  updateEnquiryStatus: (id: string, status: string) =>
    request<Enquiry>(`/enquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  // Blogs
  getBlogs: () => request<BlogPost[]>("/blogs"),
  getBlog: (slug: string) => request<BlogPost>(`/blogs/${slug}`),
  createBlog: (body: Partial<BlogPost>) =>
    request<BlogPost>("/blogs", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteBlog: (id: string) =>
    request<{ message: string }>(`/blogs/${id}`, { method: "DELETE" }),

  // Admin stats
  getAdminStats: () => request<AdminStats>("/admin/stats"),
};
