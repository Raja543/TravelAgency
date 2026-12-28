import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Hotel,
  MapPin,
  Star,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../services/api";
import { useAuthStore } from "../store/authStore";
import { calcDiscountPercent, formatCurrency, formatDate } from "../utils/format";

export default function PackageDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const [openDay, setOpenDay] = useState<number>(1);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [travellers, setTravellers] = useState(2);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  const { data: pkg, isLoading, error } = useQuery({
    queryKey: ["package", slug],
    queryFn: () => api.getPackage(slug!),
    enabled: Boolean(slug),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", pkg?._id],
    queryFn: () => api.getPackageReviews(pkg!._id),
    enabled: Boolean(pkg?._id),
  });

  const { data: wishlist = [] } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.getWishlist(),
    enabled: Boolean(user),
  });

  const isSaved = pkg ? wishlist.some((w) => w._id === pkg._id) : false;

  const toggleWishlist = useMutation({
    mutationFn: () => api.toggleWishlist(pkg!._id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const submitReview = useMutation({
    mutationFn: () =>
      api.createReview({ packageId: pkg!._id, rating, comment }),
    onSuccess: () => {
      setComment("");
      setReviewMsg("Thanks! Your review has been published.");
      qc.invalidateQueries({ queryKey: ["reviews", pkg?._id] });
      qc.invalidateQueries({ queryKey: ["package", slug] });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-96 bg-slate-200 rounded-3xl" />
        <div className="h-8 bg-slate-200 rounded w-1/2" />
        <div className="h-4 bg-slate-200 rounded w-2/3" />
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl font-semibold text-slate-900">
          Package not found
        </h1>
        <Link
          to="/packages"
          className="mt-6 inline-block px-6 py-3 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-medium"
        >
          Back to packages
        </Link>
      </div>
    );
  }

  const unitPrice = pkg.discountPrice || pkg.price;
  const discount = calcDiscountPercent(pkg.price, pkg.discountPrice);
  const gallery = [pkg.coverImage, ...(pkg.gallery || [])];
  const chosenDate = selectedDate || pkg.departureDates[0] || "";

  const handleBookNow = () => {
    const qs = new URLSearchParams({
      date: chosenDate,
      travellers: String(travellers),
    });
    navigate(`/booking/${pkg.slug}?${qs.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-600 mb-4 flex items-center gap-2">
        <Link to="/" className="hover:text-[#30cf77]">Home</Link>
        <span>/</span>
        <Link to="/packages" className="hover:text-[#30cf77]">Packages</Link>
        <span>/</span>
        <span className="text-slate-800">{pkg.title}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full bg-[#c5f8dc] text-[#30cf77] text-xs font-semibold capitalize">
              {pkg.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium capitalize">
              {pkg.region}
            </span>
            {discount > 0 && (
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                Save {discount}%
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-slate-900">
            {pkg.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#30cf77]" />
              {pkg.locationLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#30cf77]" />
              {pkg.durationDays} Days / {pkg.durationNights} Nights
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-slate-800">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {pkg.rating.toFixed(1)} ({reviews.length || pkg.reviewsCount} reviews)
            </span>
          </div>
        </div>

        {user && (
          <button
            onClick={() => toggleWishlist.mutate()}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-colors ${
              isSaved
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-slate-200 hover:border-[#47da93] text-slate-700"
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
            {isSaved ? "Saved" : "Save"}
          </button>
        )}
      </div>

      {/* Gallery */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 rounded-3xl overflow-hidden">
        <button
          type="button"
          onClick={() => setLightboxIdx(0)}
          className="md:col-span-2 h-80 sm:h-[420px] bg-slate-100 overflow-hidden group cursor-zoom-in"
        >
          <img
            src={gallery[0]}
            alt={pkg.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </button>
        <div className="hidden md:grid grid-rows-2 gap-4 h-[420px]">
          <button
            type="button"
            onClick={() => setLightboxIdx(gallery[1] ? 1 : 0)}
            className="overflow-hidden bg-slate-100 group cursor-zoom-in"
          >
            <img
              src={gallery[1] || gallery[0]}
              alt={`${pkg.title} gallery`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </button>
          <button
            type="button"
            onClick={() => setLightboxIdx(gallery[2] ? 2 : 0)}
            className="overflow-hidden bg-slate-100 group cursor-zoom-in"
          >
            <img
              src={gallery[2] || gallery[0]}
              alt={`${pkg.title} gallery`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </button>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[110] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              onClick={() => setLightboxIdx(null)}
              aria-label="Close gallery"
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            {gallery.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
                  }}
                  aria-label="Previous image"
                  className="absolute left-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % gallery.length);
                  }}
                  aria-label="Next image"
                  className="absolute right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
            <motion.img
              key={lightboxIdx}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              src={gallery[lightboxIdx]}
              alt={pkg.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content + Sticky Booking Card */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2 space-y-12">
          {/* Overview */}
          <section>
            <h2 className="font-serif text-2xl font-semibold text-slate-900">
              Journey Overview
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">{pkg.overview}</p>
          </section>

          {/* Itinerary */}
          <section>
            <h2 className="font-serif text-2xl font-semibold text-slate-900 mb-5">
              Day-by-Day Itinerary
            </h2>
            <div className="space-y-3">
              {pkg.itinerary.map((item) => {
                const isOpen = openDay === item.day;
                return (
                  <div
                    key={item.day}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenDay(isOpen ? 0 : item.day)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="w-9 h-9 rounded-full bg-[#c5f8dc] text-[#30cf77] text-xs font-bold flex items-center justify-center shrink-0">
                          D{item.day}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {item.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-600 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 text-sm text-slate-600 border-t border-slate-100">
                        <p className="leading-relaxed">{item.description}</p>
                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                          {item.meals && <span>Meals: {item.meals}</span>}
                          {item.stay && <span>Stay: {item.stay}</span>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Included / Excluded */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#47da93] bg-[#e2ffef]0/10 p-6">
              <h3 className="font-serif text-xl font-semibold text-slate-900 mb-4">
                What's included
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {pkg.included.map((inc) => (
                  <li key={inc} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-[#eefdf4] p-6">
              <h3 className="font-serif text-xl font-semibold text-slate-900 mb-4">
                What's excluded
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                {pkg.excluded.map((exc) => (
                  <li key={exc} className="flex items-start gap-2.5">
                    <X className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Hotel info */}
          {pkg.hotelInfo?.name && (
            <section className="rounded-2xl border border-slate-200 p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#c5f8dc] text-[#30cf77] flex items-center justify-center shrink-0">
                <Hotel className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-slate-900">
                  Featured Stay: {pkg.hotelInfo.name}
                </h3>
                <p className="text-xs text-amber-600 font-medium mt-0.5">
                  {"★".repeat(pkg.hotelInfo.stars || 4)} Handpicked Property
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {pkg.hotelInfo.description}
                </p>
              </div>
            </section>
          )}

          {/* Reviews */}
          <section>
            <h2 className="font-serif text-2xl font-semibold text-slate-900 mb-5">
              Traveller Reviews ({reviews.length})
            </h2>
            <div className="space-y-4">
              {reviews.map((r) => (
                <div
                  key={r._id}
                  className="rounded-2xl border border-slate-200 p-5 bg-white"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-900 text-sm">
                      {r.userName}
                    </p>
                    <span className="text-xs text-slate-600">
                      {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {r.comment}
                  </p>
                </div>
              ))}
            </div>

            {user ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (comment.trim()) submitReview.mutate();
                }}
                className="mt-6 rounded-2xl border border-slate-200 bg-[#f6f9f7] p-5 space-y-3"
              >
                <h3 className="font-semibold text-slate-900 text-sm">
                  Share your experience
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600">Rating:</span>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setRating(n)}
                      className={`p-1 ${n <= rating ? "text-amber-400" : "text-slate-700"}`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  rows={3}
                  placeholder="Write a brief review..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30cf77]"
                />
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitReview.isPending}
                    className="px-5 py-2 rounded-full bg-[#30cf77] text-white text-xs font-semibold hover:brightness-110"
                  >
                    {submitReview.isPending ? "Posting..." : "Post Review"}
                  </button>
                  {reviewMsg && (
                    <span className="text-xs text-[#14532d]">{reviewMsg}</span>
                  )}
                </div>
              </form>
            ) : (
              <p className="mt-5 text-sm text-slate-600">
                <Link to="/login" className="text-[#30cf77] font-semibold underline">
                  Sign in
                </Link>{" "}
                to leave a review.
              </p>
            )}
          </section>
        </div>

        {/* Sticky Booking Widget */}
        <aside className="lg:sticky lg:top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xs text-slate-600">Starting from</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-slate-900">
                  {formatCurrency(unitPrice)}
                </span>
                {discount > 0 && (
                  <span className="text-sm text-slate-600 line-through">
                    {formatCurrency(pkg.price)}
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-600">per traveller</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#e2ffef] text-[#14532d] text-xs font-medium">
              {pkg.availableSpots} spots left
            </span>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#30cf77]" />
                Departure Date
              </label>
              <select
                value={chosenDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#30cf77]"
              >
                {pkg.departureDates.map((d) => (
                  <option key={d} value={d}>
                    {formatDate(d)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-1.5">
                <Users className="w-3.5 h-3.5 text-[#30cf77]" />
                Travellers
              </label>
              <div className="flex items-center justify-between border border-slate-200 rounded-xl px-3.5 py-2">
                <button
                  type="button"
                  onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                  className="w-8 h-8 rounded-full border border-slate-200 text-slate-700 hover:bg-[#eefdf4]"
                >
                  −
                </button>
                <span className="font-semibold text-sm">{travellers}</span>
                <button
                  type="button"
                  onClick={() =>
                    setTravellers((t) => Math.min(pkg.maxGroupSize, t + 1))
                  }
                  className="w-8 h-8 rounded-full border border-slate-200 text-slate-700 hover:bg-[#eefdf4]"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
            <span className="text-slate-600">
              {formatCurrency(unitPrice)} × {travellers}
            </span>
            <span className="font-bold text-slate-900">
              {formatCurrency(unitPrice * travellers)}
            </span>
          </div>

          <button
            onClick={handleBookNow}
            className="mt-5 w-full py-3.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold hover:brightness-110 transition-colors shadow-sm"
          >
            Continue to Booking
          </button>

          <a
            href={`https://wa.me/919820011223?text=${encodeURIComponent(
              `Hi Trivago! I'm interested in "${pkg.title}".`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 block w-full py-3 rounded-full border border-slate-200 text-center text-sm font-medium text-slate-700 hover:bg-[#eefdf4] transition-colors"
          >
            Enquire on WhatsApp
          </a>
        </aside>
      </div>
    </div>
  );
}
