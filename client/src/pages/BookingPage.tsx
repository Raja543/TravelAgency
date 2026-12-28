import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Lock, Tag } from "lucide-react";
import { api } from "../services/api";
import { useAuthStore } from "../store/authStore";
import { toast } from "../store/toastStore";
import { formatCurrency, formatDate } from "../utils/format";
import type { Booking } from "../types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const bookingSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(8, "Valid phone required"),
  city: z.string().optional(),
  specialRequests: z.string().optional(),
});

type BookingForm = z.infer<typeof bookingSchema>;

const ADD_ONS = [
  { label: "Airport Fast-Track & Lounge", price: 3500 },
  { label: "Comprehensive Travel Insurance", price: 1800 },
  { label: "Private Sunset Photography Session", price: 4500 },
];

export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();

  const [travellers, setTravellers] = useState(
    Number(searchParams.get("travellers")) || 2
  );
  const [departureDate, setDepartureDate] = useState(
    searchParams.get("date") || ""
  );
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [confirmed, setConfirmed] = useState<{
    booking: Booking;
    transactionId: string;
  } | null>(null);

  const { data: pkg, isLoading } = useQuery({
    queryKey: ["package", slug],
    queryFn: () => api.getPackage(slug!),
    enabled: Boolean(slug),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      fullName: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      city: user?.city || "",
    },
  });

  const unitPrice = pkg ? pkg.discountPrice || pkg.price : 0;
  const chosenAddOns = ADD_ONS.filter((a) => selectedAddOns.includes(a.label));
  const addOnTotal = chosenAddOns.reduce((s, a) => s + a.price, 0);
  const subtotal = unitPrice * travellers + addOnTotal;
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxable * 0.05);
  const totalAmount = taxable + taxAmount;

  const toggleAddOn = (label: string) =>
    setSelectedAddOns((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    );

  const applyCoupon = async () => {
    setCouponError("");
    if (!couponInput.trim()) return;
    try {
      const res = await api.validateCoupon(couponInput.trim(), subtotal);
      setAppliedCoupon({
        code: res.coupon.code,
        discountAmount: res.discountAmount,
      });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : "Invalid coupon");
    }
  };

  const createBooking = useMutation({
    mutationFn: async (form: BookingForm) => {
      const bookingPayload = {
        packageId: pkg!._id,
        departureDate: departureDate || pkg!.departureDates[0],
        travellers,
        guestDetails: {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          city: form.city || "",
        },
        addOns: chosenAddOns,
        specialRequests: form.specialRequests || "",
        couponCode: appliedCoupon?.code || "",
      };

      // Real Razorpay Checkout flow (Test Mode)
      if (paymentMethod === "razorpay" && window.Razorpay) {
        const order = await api.createRazorpayOrder({
          packageId: pkg!._id,
          travellers,
          addOns: chosenAddOns,
          couponCode: appliedCoupon?.code || "",
        });

        return new Promise<{ booking: Booking; payment: { transactionId: string } }>(
          (resolve, reject) => {
            const rzp = new window.Razorpay!({
              key: order.keyId,
              amount: order.amount,
              currency: order.currency,
              name: "Trivago",
              description: pkg!.title,
              order_id: order.orderId,
              prefill: {
                name: form.fullName,
                email: form.email,
                contact: form.phone,
              },
              theme: { color: "#30cf77" },
              handler: async (response: Record<string, string>) => {
                try {
                  const verified = await api.verifyRazorpayPayment({
                    ...bookingPayload,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  });
                  resolve(verified);
                } catch (err) {
                  reject(err);
                }
              },
              modal: {
                ondismiss: () => reject(new Error("Payment cancelled")),
              },
            });
            rzp.open();
          }
        );
      }

      return api.createBooking({
        ...bookingPayload,
        paymentMethod,
      });
    },
    onSuccess: (res) => {
      toast.success("Booking confirmed!");
      setConfirmed({
        booking: res.booking,
        transactionId: res.payment.transactionId,
      });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Payment failed");
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-600">
        Loading booking summary...
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="font-serif text-2xl">Package not found</p>
        <Link to="/packages" className="mt-4 inline-block text-[#30cf77] underline">
          Browse packages
        </Link>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#14532d] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="mt-6 font-serif text-4xl font-semibold text-slate-900">
          Your journey is confirmed!
        </h1>
        <p className="mt-3 text-slate-600">
          Booking reference{" "}
          <span className="font-mono font-semibold text-slate-900">
            {confirmed.booking.bookingRef}
          </span>
        </p>
        <div className="mt-8 rounded-2xl border border-slate-200 bg-[#f6f9f7] p-6 text-left space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Package</span>
            <span className="font-semibold text-slate-900">{pkg.title}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Departure</span>
            <span>{formatDate(confirmed.booking.departureDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Travellers</span>
            <span>{confirmed.booking.travellers}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Transaction ID</span>
            <span className="font-mono">{confirmed.transactionId}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold">
            <span>Total Paid</span>
            <span>{formatCurrency(confirmed.booking.totalAmount)}</span>
          </div>
        </div>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            to="/dashboard"
            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold"
          >
            View My Bookings
          </Link>
          <Link
            to="/"
            className="px-6 py-3 rounded-full border border-slate-200 text-sm font-medium text-slate-700"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900">
        Complete Your Booking
      </h1>
      <p className="mt-2 text-slate-600">
        Review your itinerary options and guest details for{" "}
        <span className="font-semibold text-slate-900">{pkg.title}</span>.
      </p>

      {!user && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-700 flex flex-wrap items-center justify-between gap-2">
          <span>Please sign in to confirm your booking and save it to your dashboard.</span>
          <Link
            to="/login"
            className="px-4 py-1.5 rounded-full bg-amber-700 text-white font-semibold text-xs"
          >
            Sign in now
          </Link>
        </div>
      )}

      <form
        onSubmit={handleSubmit((data) => createBooking.mutate(data))}
        className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
      >
        <div className="lg:col-span-2 space-y-6">
          {/* Trip details */}
          <div className="rounded-2xl border border-slate-200 p-6 bg-white">
            <h2 className="font-serif text-xl font-semibold text-slate-900 mb-4">
              1. Departure & Travellers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Departure Date
                </label>
                <select
                  value={departureDate || pkg.departureDates[0]}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                >
                  {pkg.departureDates.map((d) => (
                    <option key={d} value={d}>
                      {formatDate(d)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Number of Travellers
                </label>
                <input
                  type="number"
                  min={1}
                  max={pkg.maxGroupSize}
                  value={travellers}
                  onChange={(e) => setTravellers(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Guest details */}
          <div className="rounded-2xl border border-slate-200 p-6 bg-white">
            <h2 className="font-serif text-xl font-semibold text-slate-900 mb-4">
              2. Lead Traveller Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  {...register("fullName")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                {errors.fullName && (
                  <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  {...register("email")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                {errors.email && (
                  <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone / WhatsApp
                </label>
                <input
                  {...register("phone")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                {errors.phone && (
                  <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City
                </label>
                <input
                  {...register("city")}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Special Requests (Optional)
              </label>
              <textarea
                {...register("specialRequests")}
                rows={3}
                placeholder="Dietary preferences, honeymoon decor, airport pickup notes..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Add-ons */}
          <div className="rounded-2xl border border-slate-200 p-6 bg-white">
            <h2 className="font-serif text-xl font-semibold text-slate-900 mb-4">
              3. Optional Add-Ons
            </h2>
            <div className="space-y-2.5">
              {ADD_ONS.map((add) => {
                const checked = selectedAddOns.includes(add.label);
                return (
                  <label
                    key={add.label}
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                      checked
                        ? "border-[#30cf77] bg-[#eefdf4]"
                        : "border-slate-200 hover:bg-[#eefdf4]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddOn(add.label)}
                        className="accent-[#30cf77]"
                      />
                      <span className="text-sm font-medium text-slate-800">
                        {add.label}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      +{formatCurrency(add.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Payment */}
          <div className="rounded-2xl border border-slate-200 p-6 bg-white">
            <h2 className="font-serif text-xl font-semibold text-slate-900 mb-1">
              4. Payment Method
            </h2>
            <p className="text-xs text-slate-600 mb-4">
              Choose <strong>Razorpay (Test Mode)</strong> to launch the real Razorpay Checkout popup with server-side signature verification.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: "razorpay", label: "Razorpay Checkout (Test Mode)" },
                { id: "demo_razorpay", label: "Instant Demo Booking" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`py-3 px-4 rounded-xl border text-sm font-medium transition-colors ${
                    paymentMethod === m.id
                      ? "border-[#30cf77] bg-[#c5f8dc] text-[#14532d]"
                      : "border-slate-200 text-slate-600 hover:bg-[#eefdf4]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Price Summary */}
        <aside className="lg:sticky lg:top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg space-y-5">
          <div className="flex items-center gap-3">
            <img
              src={pkg.coverImage}
              alt={pkg.title}
              className="w-16 h-16 rounded-xl object-cover"
            />
            <div>
              <h3 className="font-serif font-semibold text-slate-900 leading-snug">
                {pkg.title}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {pkg.durationDays}D / {pkg.durationNights}N • {travellers} traveller(s)
              </p>
            </div>
          </div>

          {/* Coupon */}
          <div>
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1.5">
              <Tag className="w-3.5 h-3.5 text-[#30cf77]" />
              Promo Code (try TRIVAGO10)
            </label>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter code"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="px-4 py-2 rounded-xl bg-[#30cf77] text-white text-xs font-semibold"
              >
                Apply
              </button>
            </div>
            {couponError && (
              <p className="text-xs text-rose-600 mt-1">{couponError}</p>
            )}
            {appliedCoupon && (
              <p className="text-xs text-[#14532d] mt-1 font-medium">
                ✓ {appliedCoupon.code} applied (−{formatCurrency(appliedCoupon.discountAmount)})
              </p>
            )}
          </div>

          <div className="space-y-2 text-sm border-t border-slate-100 pt-4">
            <div className="flex justify-between text-slate-600">
              <span>Package ({travellers} × {formatCurrency(unitPrice)})</span>
              <span>{formatCurrency(unitPrice * travellers)}</span>
            </div>
            {addOnTotal > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Add-ons</span>
                <span>{formatCurrency(addOnTotal)}</span>
              </div>
            )}
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#14532d]">
                <span>Coupon discount</span>
                <span>−{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>GST & taxes (5%)</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200 text-lg font-bold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          {createBooking.isError && (
            <p className="text-xs text-rose-600">
              {(createBooking.error as Error).message}
            </p>
          )}

          <button
            type="submit"
            disabled={!user || createBooking.isPending}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold hover:brightness-110 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {createBooking.isPending
              ? "Confirming..."
              : `Pay ${formatCurrency(totalAmount)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
