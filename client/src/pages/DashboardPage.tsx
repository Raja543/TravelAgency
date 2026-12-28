import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Heart, Printer, User as UserIcon, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../services/api";
import { useAuthStore } from "../store/authStore";
import { toast } from "../store/toastStore";
import PackageCard from "../components/cards/PackageCard";
import { EmptyState, StatusBadge } from "../components/common/UI";
import { formatCurrency, formatDate } from "../utils/format";
import type { Booking } from "../types";

export default function DashboardPage() {
  const { user, setUser } = useAuthStore();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"bookings" | "wishlist" | "profile">("bookings");
  const [invoiceBooking, setInvoiceBooking] = useState<Booking | null>(null);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(user?.city || "");
  const [savedMsg, setSavedMsg] = useState("");

  const { data: bookings = [] } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => api.getMyBookings(),
  });

  const { data: wishlist = [] } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.getWishlist(),
  });

  const cancelBooking = useMutation({
    mutationFn: (id: string) => api.cancelBooking(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["my-bookings"] }),
  });

  const toggleSave = useMutation({
    mutationFn: (id: string) => api.toggleWishlist(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const updateProfile = useMutation({
    mutationFn: () => api.updateProfile({ name, phone, city }),
    onSuccess: (res) => {
      setUser(res.user);
      setSavedMsg("Profile updated.");
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#30cf77]">
            My Account
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
            Hello, {user?.name}
          </h1>
        </div>
        <div className="flex gap-2">
          {[
            { id: "bookings", label: "My Bookings", icon: Calendar },
            { id: "wishlist", label: "Wishlist", icon: Heart },
            { id: "profile", label: "Profile", icon: UserIcon },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                tab === t.id
                  ? "bg-[#30cf77] text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:border-[#47da93]"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {tab === "bookings" && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <EmptyState
                title="No bookings yet"
                description="Start planning your next domestic or international escape."
                action={
                  <Link
                    to="/packages"
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-medium"
                  >
                    Explore packages
                  </Link>
                }
              />
            ) : (
              bookings.map((b) => (
                <div
                  key={b._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    {b.package?.coverImage && (
                      <img
                        src={b.package.coverImage}
                        alt={b.package.title}
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-slate-600">
                          {b.bookingRef}
                        </span>
                        <StatusBadge status={b.status} />
                        <StatusBadge status={b.paymentStatus} />
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-slate-900">
                        {b.package?.title || "Tour Package"}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Departure: {formatDate(b.departureDate)} • {b.travellers}{" "}
                        traveller(s)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 self-end md:self-center">
                    <div className="text-right">
                      <span className="block text-[11px] text-slate-600">Total</span>
                      <span className="font-bold text-slate-900">
                        {formatCurrency(b.totalAmount)}
                      </span>
                    </div>
                    <button
                      onClick={() => setInvoiceBooking(b)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#30cf77] hover:text-[#219c58] transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Invoice
                    </button>
                    {b.status === "confirmed" && (
                      <button
                        onClick={() => {
                          cancelBooking.mutate(b._id);
                          toast.info("Booking cancellation requested.");
                        }}
                        className="px-3.5 py-2 rounded-full border border-rose-200 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "wishlist" && (
          <div>
            {wishlist.length === 0 ? (
              <EmptyState
                title="Your wishlist is empty"
                description="Save tour packages you love to compare them anytime."
                action={
                  <Link
                    to="/packages"
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-medium"
                  >
                    Browse packages
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map((pkg) => (
                  <PackageCard
                    key={pkg._id}
                    pkg={pkg}
                    saved
                    onToggleSave={(id) => toggleSave.mutate(id)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile.mutate();
            }}
            className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                disabled
                value={user?.email || ""}
                className="w-full rounded-xl border border-slate-200 bg-[#eefdf4] px-3.5 py-2.5 text-sm text-slate-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                City
              </label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold"
              >
                Save changes
              </button>
              {savedMsg && (
                <span className="text-xs text-[#14532d]">{savedMsg}</span>
              )}
            </div>
          </form>
        )}
      </div>

      {/* Printable Booking Invoice Modal */}
      <AnimatePresence>
        {invoiceBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setInvoiceBooking(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-3xl bg-white shadow-2xl p-7 space-y-5"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="font-poppins font-black text-2xl text-slate-900">
                    Trivago<span className="text-[#30cf77]">.</span>
                  </p>
                  <p className="text-xs text-slate-500">Booking Confirmation & Receipt</p>
                </div>
                <button
                  onClick={() => setInvoiceBooking(null)}
                  className="no-print p-2 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Booking Reference</p>
                  <p className="font-mono font-bold text-slate-900">
                    {invoiceBooking.bookingRef}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Booked On</p>
                  <p className="font-medium text-slate-900">
                    {formatDate(invoiceBooking.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Lead Traveller</p>
                  <p className="font-semibold text-slate-900">
                    {invoiceBooking.guestDetails.fullName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {invoiceBooking.guestDetails.email}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Status</p>
                  <div className="mt-1">
                    <StatusBadge status={invoiceBooking.status} />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#eefdf4] p-4 text-sm space-y-2 border border-[#c5f8dc]">
                <p className="font-poppins font-bold text-slate-900">
                  {invoiceBooking.package?.title || "Tour Package"}
                </p>
                <p className="text-xs text-slate-600">
                  Departure: {formatDate(invoiceBooking.departureDate)} •{" "}
                  {invoiceBooking.travellers} traveller(s)
                </p>
              </div>

              <div className="space-y-2 text-sm border-t border-slate-100 pt-4">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(invoiceBooking.subtotal)}</span>
                </div>
                {invoiceBooking.discountAmount > 0 && (
                  <div className="flex justify-between text-[#219c58]">
                    <span>Discount ({invoiceBooking.couponCode})</span>
                    <span>−{formatCurrency(invoiceBooking.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>GST & Taxes (5%)</span>
                  <span>{formatCurrency(invoiceBooking.taxAmount)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-slate-200 text-lg font-bold text-slate-900">
                  <span>Total Amount</span>
                  <span>{formatCurrency(invoiceBooking.totalAmount)}</span>
                </div>
              </div>

              <div className="no-print flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setInvoiceBooking(null)}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-600"
                >
                  Close
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#30cf77] hover:bg-[#28b868] text-white text-xs font-bold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
