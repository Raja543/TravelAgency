import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  Download,
  MapPin,
  MessageSquare,
  Package as PackageIcon,
  Pencil,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../services/api";
import { toast } from "../store/toastStore";
import { StatusBadge } from "../components/common/UI";
import { formatCurrency, formatDate } from "../utils/format";
import type { ItineraryItem, TourPackage } from "../types";

type Tab =
  | "overview"
  | "packages"
  | "destinations"
  | "bookings"
  | "enquiries"
  | "coupons"
  | "reviews"
  | "blogs";

const PIE_COLORS = ["#30cf77", "#151d3f", "#47da93", "#38bdf8", "#f59e0b", "#64748b"];

interface PackageFormState {
  title: string;
  slug: string;
  destination: string;
  locationLabel: string;
  category: TourPackage["category"];
  region: TourPackage["region"];
  price: number;
  discountPrice: string;
  durationDays: number;
  durationNights: number;
  difficulty: TourPackage["difficulty"];
  maxGroupSize: number;
  availableSpots: number;
  coverImage: string;
  summary: string;
  overview: string;
  includedText: string;
  excludedText: string;
  departureDatesText: string;
  hotelName: string;
  hotelStars: number;
  hotelDescription: string;
  featured: boolean;
  bestSeller: boolean;
  itinerary: ItineraryItem[];
}

const emptyPackageForm = (defaultDestId = ""): PackageFormState => ({
  title: "",
  slug: "",
  destination: defaultDestId,
  locationLabel: "",
  category: "luxury",
  region: "domestic",
  price: 35000,
  discountPrice: "",
  durationDays: 5,
  durationNights: 4,
  difficulty: "easy",
  maxGroupSize: 12,
  availableSpots: 10,
  coverImage:
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  summary: "",
  overview: "",
  includedText: "Boutique hotel stay\nDaily breakfast\nPrivate airport transfers",
  excludedText: "Flights\nPersonal expenses",
  departureDatesText: "2027-05-15, 2027-06-12, 2027-09-10",
  hotelName: "",
  hotelStars: 4,
  hotelDescription: "",
  featured: false,
  bestSeller: false,
  itinerary: [
    {
      day: 1,
      title: "Arrival & Welcome",
      description: "Transfer to your hotel and relax.",
      meals: "Breakfast",
      stay: "Boutique Resort",
    },
  ],
});

const pkgToForm = (p: TourPackage): PackageFormState => ({
  title: p.title,
  slug: p.slug,
  destination:
    typeof p.destination === "string"
      ? p.destination
      : p.destination?._id || "",
  locationLabel: p.locationLabel,
  category: p.category,
  region: p.region,
  price: p.price,
  discountPrice: p.discountPrice ? String(p.discountPrice) : "",
  durationDays: p.durationDays,
  durationNights: p.durationNights,
  difficulty: p.difficulty,
  maxGroupSize: p.maxGroupSize,
  availableSpots: p.availableSpots,
  coverImage: p.coverImage,
  summary: p.summary,
  overview: p.overview,
  includedText: (p.included || []).join("\n"),
  excludedText: (p.excluded || []).join("\n"),
  departureDatesText: (p.departureDates || []).join(", "),
  hotelName: p.hotelInfo?.name || "",
  hotelStars: p.hotelInfo?.stars || 4,
  hotelDescription: p.hotelInfo?.description || "",
  featured: Boolean(p.featured),
  bestSeller: Boolean(p.bestSeller),
  itinerary:
    p.itinerary && p.itinerary.length > 0
      ? p.itinerary
      : emptyPackageForm().itinerary,
});

export default function AdminDashboardPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [bookingSearch, setBookingSearch] = useState("");
  const qc = useQueryClient();

  // Add/Edit Package Modal State
  const [pkgModalOpen, setPkgModalOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgForm, setPkgForm] = useState<PackageFormState>(emptyPackageForm());
  const [pkgError, setPkgError] = useState("");

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discountType: "percent" as "percent" | "fixed",
    discountValue: 10,
    minSpend: 10000,
    expiresAt: "2028-12-31",
  });

  const [newDest, setNewDest] = useState({
    name: "",
    slug: "",
    country: "",
    region: "domestic" as "domestic" | "international",
    startingPrice: 25000,
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
    description: "",
  });

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.getAdminStats(),
  });
  const { data: packages = [] } = useQuery({
    queryKey: ["packages"],
    queryFn: () => api.getPackages(),
    enabled: tab === "packages",
  });
  const { data: destinations = [] } = useQuery({
    queryKey: ["destinations"],
    queryFn: () => api.getDestinations(),
    enabled: tab === "destinations" || pkgModalOpen,
  });
  const { data: bookings = [] } = useQuery({
    queryKey: ["all-bookings"],
    queryFn: () => api.getAllBookings(),
    enabled: tab === "bookings",
  });
  const { data: enquiries = [] } = useQuery({
    queryKey: ["enquiries"],
    queryFn: () => api.getEnquiries(),
    enabled: tab === "enquiries",
  });
  const { data: coupons = [] } = useQuery({
    queryKey: ["coupons"],
    queryFn: () => api.getCoupons(),
    enabled: tab === "coupons",
  });
  const { data: reviews = [] } = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: () => api.getAllReviews(),
    enabled: tab === "reviews",
  });
  const { data: blogs = [] } = useQuery({
    queryKey: ["blogs"],
    queryFn: () => api.getBlogs(),
    enabled: tab === "blogs",
  });

  const savePackage = useMutation({
    mutationFn: () => {
      const payload: Partial<TourPackage> = {
        title: pkgForm.title.trim(),
        slug:
          pkgForm.slug.trim() ||
          pkgForm.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        destination: pkgForm.destination,
        locationLabel: pkgForm.locationLabel.trim(),
        category: pkgForm.category,
        region: pkgForm.region,
        price: Number(pkgForm.price),
        discountPrice: pkgForm.discountPrice
          ? Number(pkgForm.discountPrice)
          : undefined,
        durationDays: Number(pkgForm.durationDays),
        durationNights: Number(pkgForm.durationNights),
        difficulty: pkgForm.difficulty,
        maxGroupSize: Number(pkgForm.maxGroupSize),
        availableSpots: Number(pkgForm.availableSpots),
        coverImage: pkgForm.coverImage.trim(),
        summary: pkgForm.summary.trim(),
        overview: pkgForm.overview.trim() || pkgForm.summary.trim(),
        included: pkgForm.includedText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        excluded: pkgForm.excludedText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        departureDates: pkgForm.departureDatesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        hotelInfo: {
          name: pkgForm.hotelName.trim(),
          stars: Number(pkgForm.hotelStars),
          description: pkgForm.hotelDescription.trim(),
        },
        featured: pkgForm.featured,
        bestSeller: pkgForm.bestSeller,
        itinerary: pkgForm.itinerary
          .filter((i) => i.title.trim())
          .map((i, idx) => ({ ...i, day: idx + 1 })),
      };

      return editingPkgId
        ? api.updatePackage(editingPkgId, payload)
        : api.createPackage(payload);
    },
    onSuccess: () => {
      setPkgError("");
      setPkgModalOpen(false);
      toast.success(editingPkgId ? "Package updated!" : "New package created!");
      setEditingPkgId(null);
      qc.invalidateQueries({ queryKey: ["packages"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (err) => {
      setPkgError(err instanceof Error ? err.message : "Failed to save package");
    },
  });

  const openAddPackage = () => {
    setEditingPkgId(null);
    setPkgError("");
    setPkgForm(emptyPackageForm(destinations[0]?._id || ""));
    setPkgModalOpen(true);
  };

  const openEditPackage = (pkg: TourPackage) => {
    setEditingPkgId(pkg._id);
    setPkgError("");
    setPkgForm(pkgToForm(pkg));
    setPkgModalOpen(true);
  };

  const deletePkg = useMutation({
    mutationFn: (id: string) => api.deletePackage(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["packages"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });

  const addDest = useMutation({
    mutationFn: () =>
      api.createDestination({
        ...newDest,
        slug:
          newDest.slug ||
          newDest.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      }),
    onSuccess: () => {
      setNewDest({
        name: "",
        slug: "",
        country: "",
        region: "domestic",
        startingPrice: 25000,
        image:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        description: "",
      });
      qc.invalidateQueries({ queryKey: ["destinations"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });

  const deleteDest = useMutation({
    mutationFn: (id: string) => api.deleteDestination(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["destinations"] }),
  });

  const updateBooking = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.updateBookingStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-bookings"] });
      qc.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });

  const updateEnquiry = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.updateEnquiryStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["enquiries"] }),
  });

  const addCoupon = useMutation({
    mutationFn: () => api.createCoupon(newCoupon),
    onSuccess: () => {
      setNewCoupon({
        code: "",
        discountType: "percent",
        discountValue: 10,
        minSpend: 10000,
        expiresAt: "2028-12-31",
      });
      qc.invalidateQueries({ queryKey: ["coupons"] });
    },
  });

  const deleteCoupon = useMutation({
    mutationFn: (id: string) => api.deleteCoupon(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["coupons"] }),
  });

  const deleteReview = useMutation({
    mutationFn: (id: string) => api.deleteReview(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reviews"] }),
  });

  const deleteBlog = useMutation({
    mutationFn: (id: string) => api.deleteBlog(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["blogs"] }),
  });

  const tabs: { id: Tab; label: string; icon: typeof BarChart3 }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "bookings", label: "Bookings", icon: CalendarCheck },
    { id: "packages", label: "Packages", icon: PackageIcon },
    { id: "destinations", label: "Destinations", icon: MapPin },
    { id: "enquiries", label: "Enquiries", icon: MessageSquare },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "reviews", label: "Reviews", icon: Star },
    { id: "blogs", label: "Journal", icon: BookOpen },
  ];

  return (
    <div className="trivago-mint-grad min-h-[calc(100vh-80px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#30cf77]">
              Admin Console
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-slate-900 mt-1">
              Trivago Operations Dashboard
            </h1>
          </div>
          {tab === "packages" && (
            <button
              onClick={openAddPackage}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold shadow-md shadow-brand-700/20 hover:shadow-lg transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Package
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <aside className="lg:col-span-3 rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-md p-3 shadow-sm space-y-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`relative w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                  tab === t.id
                    ? "text-white"
                    : "text-slate-600 hover:bg-slate-100/70"
                }`}
              >
                {tab === t.id && (
                  <motion.span
                    layoutId="admin-tab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-2xl bg-[#30cf77] shadow-sm"
                  />
                )}
                <t.icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </aside>

          <section className="lg:col-span-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {tab === "overview" && stats && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {[
                        {
                          label: "Total Revenue",
                          value: formatCurrency(stats.kpis.totalRevenue),
                          accent: "from-[#eefdf4] to-white",
                        },
                        {
                          label: "Total Bookings",
                          value: stats.kpis.totalBookings,
                          accent: "from-[#e2ffef] to-white",
                        },
                        {
                          label: "Customers",
                          value: stats.kpis.totalCustomers,
                          accent: "from-[#f6f9f7] to-white",
                        },
                        {
                          label: "Tour Packages",
                          value: stats.kpis.totalPackages,
                          accent: "from-[#f6f9f7] to-white",
                        },
                        {
                          label: "Destinations",
                          value: stats.kpis.totalDestinations,
                          accent: "from-[#eefdf4] to-white",
                        },
                        {
                          label: "Open Enquiries",
                          value: stats.kpis.openEnquiries,
                          accent: "from-amber-50 to-white",
                        },
                      ].map((kpi) => (
                        <motion.div
                          key={kpi.label}
                          whileHover={{ y: -3 }}
                          className={`rounded-3xl border border-slate-200 bg-gradient-to-br ${kpi.accent} p-6 shadow-sm`}
                        >
                          <p className="text-xs font-medium uppercase tracking-wider text-slate-600">
                            {kpi.label}
                          </p>
                          <p className="font-serif text-3xl font-semibold text-slate-900 mt-2">
                            {kpi.value}
                          </p>
                        </motion.div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h3 className="font-semibold text-slate-900 text-sm mb-4">
                          Revenue Trend (INR)
                        </h3>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.revenueTrend}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                              <XAxis dataKey="month" fontSize={12} />
                              <YAxis fontSize={12} />
                              <Tooltip />
                              <Bar
                                dataKey="revenue"
                                fill="#30cf77"
                                radius={[8, 8, 0, 0]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h3 className="font-semibold text-slate-900 text-sm mb-4">
                          Bookings by Category
                        </h3>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={stats.bookingsByCategory}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={48}
                                outerRadius={85}
                                paddingAngle={3}
                                label
                              >
                                {stats.bookingsByCategory.map((_, i) => (
                                  <Cell
                                    key={i}
                                    fill={PIE_COLORS[i % PIE_COLORS.length]}
                                  />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {tab === "bookings" && (() => {
                  const filteredBookings = bookings.filter((b) => {
                    const term = bookingSearch.toLowerCase();
                    if (!term) return true;
                    return (
                      b.bookingRef.toLowerCase().includes(term) ||
                      (b.package?.title || "").toLowerCase().includes(term) ||
                      b.guestDetails.fullName.toLowerCase().includes(term) ||
                      b.guestDetails.email.toLowerCase().includes(term)
                    );
                  });

                  const exportCsv = () => {
                    const headers = ["Ref", "Package", "Guest", "Email", "Departure", "Travellers", "Total", "Status"];
                    const rows = filteredBookings.map((b) => [
                      b.bookingRef,
                      `"${(b.package?.title || "").replace(/"/g, '""')}"`,
                      `"${b.guestDetails.fullName}"`,
                      b.guestDetails.email,
                      b.departureDate,
                      b.travellers,
                      b.totalAmount,
                      b.status,
                    ]);
                    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
                    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "trivago-bookings.csv";
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success("Bookings exported to CSV!");
                  };

                  return (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-3 justify-between">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="w-4 h-4 text-[#30cf77] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          value={bookingSearch}
                          onChange={(e) => setBookingSearch(e.target.value)}
                          placeholder="Search ref, package, or guest..."
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#30cf77]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={exportCsv}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#151d3f] text-white text-xs font-bold hover:opacity-90 transition"
                      >
                        <Download className="w-4 h-4" />
                        Export CSV
                      </button>
                    </div>

                  <div className="rounded-3xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#eefdf4] text-xs uppercase text-slate-600">
                        <tr>
                          <th className="px-5 py-3.5">Ref</th>
                          <th className="px-5 py-3.5">Package</th>
                          <th className="px-5 py-3.5">Guest</th>
                          <th className="px-5 py-3.5">Total</th>
                          <th className="px-5 py-3.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredBookings.map((b) => (
                          <tr key={b._id} className="hover:bg-[#eefdf4]">
                            <td className="px-5 py-3.5 font-mono text-xs">
                              {b.bookingRef}
                            </td>
                            <td className="px-5 py-3.5 font-medium">
                              {b.package?.title}
                            </td>
                            <td className="px-5 py-3.5">
                              {b.guestDetails.fullName}
                            </td>
                            <td className="px-5 py-3.5 font-semibold">
                              {formatCurrency(b.totalAmount)}
                            </td>
                            <td className="px-5 py-3.5">
                              <select
                                value={b.status}
                                onChange={(e) => {
                                  updateBooking.mutate({
                                    id: b._id,
                                    status: e.target.value,
                                  });
                                  toast.info(`Status updated to ${e.target.value}`);
                                }}
                                className="rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs bg-white"
                              >
                                <option value="pending">pending</option>
                                <option value="confirmed">confirmed</option>
                                <option value="completed">completed</option>
                                <option value="cancelled">cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  </div>
                  );
                })()}

                {tab === "packages" && (
                  <div className="rounded-3xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-[#eefdf4] text-xs uppercase text-slate-600">
                        <tr>
                          <th className="px-5 py-3.5">Package</th>
                          <th className="px-5 py-3.5">Category</th>
                          <th className="px-5 py-3.5">Duration</th>
                          <th className="px-5 py-3.5">Price</th>
                          <th className="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {packages.map((p) => (
                          <tr key={p._id} className="hover:bg-[#eefdf4]">
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.coverImage}
                                  alt={p.title}
                                  className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-100"
                                />
                                <div>
                                  <p className="font-semibold text-slate-900">
                                    {p.title}
                                  </p>
                                  <p className="text-xs text-slate-600">
                                    {p.locationLabel}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 capitalize">{p.category}</td>
                            <td className="px-5 py-3.5 text-xs text-slate-600">
                              {p.durationDays}D / {p.durationNights}N
                            </td>
                            <td className="px-5 py-3.5 font-semibold">
                              {formatCurrency(p.discountPrice || p.price)}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => openEditPackage(p)}
                                  title="Edit package"
                                  className="p-2 rounded-xl text-slate-600 hover:text-[#30cf77] hover:bg-[#c5f8dc] transition-colors"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => deletePkg.mutate(p._id)}
                                  title="Delete package"
                                  className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {tab === "destinations" && (
                  <div className="space-y-6">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        addDest.mutate();
                      }}
                      className="rounded-3xl border border-slate-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-sm"
                    >
                      <input
                        required
                        placeholder="Destination name"
                        value={newDest.name}
                        onChange={(e) =>
                          setNewDest({ ...newDest, name: e.target.value })
                        }
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <input
                        required
                        placeholder="Country"
                        value={newDest.country}
                        onChange={(e) =>
                          setNewDest({ ...newDest, country: e.target.value })
                        }
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <select
                        value={newDest.region}
                        onChange={(e) =>
                          setNewDest({
                            ...newDest,
                            region: e.target.value as
                              | "domestic"
                              | "international",
                          })
                        }
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      >
                        <option value="domestic">Domestic</option>
                        <option value="international">International</option>
                      </select>
                      <input
                        required
                        placeholder="Short description"
                        value={newDest.description}
                        onChange={(e) =>
                          setNewDest({
                            ...newDest,
                            description: e.target.value,
                          })
                        }
                        className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold px-4 py-2.5 hover:brightness-110"
                      >
                        <Plus className="w-4 h-4" /> Add Destination
                      </button>
                    </form>

                    <div className="rounded-3xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#eefdf4] text-xs uppercase text-slate-600">
                          <tr>
                            <th className="px-5 py-3.5">Name</th>
                            <th className="px-5 py-3.5">Country</th>
                            <th className="px-5 py-3.5">Region</th>
                            <th className="px-5 py-3.5">Starting</th>
                            <th className="px-5 py-3.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {destinations.map((d) => (
                            <tr key={d._id} className="hover:bg-[#eefdf4]">
                              <td className="px-5 py-3.5 font-medium">
                                {d.name}
                              </td>
                              <td className="px-5 py-3.5">{d.country}</td>
                              <td className="px-5 py-3.5 capitalize">
                                {d.region}
                              </td>
                              <td className="px-5 py-3.5">
                                {formatCurrency(d.startingPrice)}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => deleteDest.mutate(d._id)}
                                  className="text-rose-600 hover:bg-rose-50 p-2 rounded-xl"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tab === "enquiries" && (
                  <div className="space-y-3">
                    {enquiries.map((enq) => (
                      <div
                        key={enq._id}
                        className="rounded-3xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-slate-900">
                              {enq.name}
                            </span>
                            <StatusBadge status={enq.status} />
                          </div>
                          <p className="text-xs text-slate-600">
                            {enq.email} {enq.phone && `• ${enq.phone}`} •{" "}
                            {formatDate(enq.createdAt)}
                          </p>
                          <p className="font-medium text-sm text-slate-800 mt-2">
                            {enq.subject}
                          </p>
                          <p className="text-sm text-slate-600 mt-1">
                            {enq.message}
                          </p>
                        </div>
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            updateEnquiry.mutate({
                              id: enq._id,
                              status: e.target.value,
                            })
                          }
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs self-start bg-white"
                        >
                          <option value="new">new</option>
                          <option value="in_progress">in progress</option>
                          <option value="resolved">resolved</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "coupons" && (
                  <div className="space-y-6">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        addCoupon.mutate();
                      }}
                      className="rounded-3xl border border-slate-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-4 gap-3 shadow-sm"
                    >
                      <input
                        required
                        placeholder="CODE (e.g. SUMMER15)"
                        value={newCoupon.code}
                        onChange={(e) =>
                          setNewCoupon({
                            ...newCoupon,
                            code: e.target.value.toUpperCase(),
                          })
                        }
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm uppercase"
                      />
                      <select
                        value={newCoupon.discountType}
                        onChange={(e) =>
                          setNewCoupon({
                            ...newCoupon,
                            discountType: e.target.value as "percent" | "fixed",
                          })
                        }
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      >
                        <option value="percent">Percent (%)</option>
                        <option value="fixed">Fixed (₹)</option>
                      </select>
                      <input
                        type="number"
                        required
                        value={newCoupon.discountValue}
                        onChange={(e) =>
                          setNewCoupon({
                            ...newCoupon,
                            discountValue: Number(e.target.value),
                          })
                        }
                        className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold px-4 py-2.5"
                      >
                        Create Coupon
                      </button>
                    </form>

                    <div className="rounded-3xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#eefdf4] text-xs uppercase text-slate-600">
                          <tr>
                            <th className="px-5 py-3.5">Code</th>
                            <th className="px-5 py-3.5">Discount</th>
                            <th className="px-5 py-3.5">Min Spend</th>
                            <th className="px-5 py-3.5">Used</th>
                            <th className="px-5 py-3.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {coupons.map((c) => (
                            <tr key={c._id}>
                              <td className="px-5 py-3.5 font-mono font-semibold">
                                {c.code}
                              </td>
                              <td className="px-5 py-3.5">
                                {c.discountType === "percent"
                                  ? `${c.discountValue}%`
                                  : formatCurrency(c.discountValue)}
                              </td>
                              <td className="px-5 py-3.5">
                                {formatCurrency(c.minSpend)}
                              </td>
                              <td className="px-5 py-3.5">
                                {c.usedCount}/{c.maxUses}
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button
                                  onClick={() => deleteCoupon.mutate(c._id)}
                                  className="text-rose-600 p-2 rounded-xl hover:bg-rose-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tab === "reviews" && (
                  <div className="space-y-3">
                    {reviews.map((r) => (
                      <div
                        key={r._id}
                        className="rounded-3xl border border-slate-200 bg-white p-5 flex items-start justify-between gap-4 shadow-sm"
                      >
                        <div>
                          <p className="font-semibold text-sm text-slate-900">
                            {r.userName} • {"★".repeat(r.rating)}
                          </p>
                          <p className="text-sm text-slate-600 mt-1">
                            {r.comment}
                          </p>
                        </div>
                        <button
                          onClick={() => deleteReview.mutate(r._id)}
                          className="text-rose-600 p-2 rounded-xl hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {tab === "blogs" && (
                  <div className="space-y-3">
                    {blogs.map((b) => (
                      <div
                        key={b._id}
                        className="rounded-3xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4 shadow-sm"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {b.title}
                          </p>
                          <p className="text-xs text-slate-600">
                            {b.category} • {b.author}
                          </p>
                        </div>
                        <button
                          onClick={() => deleteBlog.mutate(b._id)}
                          className="text-rose-600 p-2 rounded-xl hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </section>
        </div>
      </div>

      {/* Add / Edit Package Modal */}
      <AnimatePresence>
        {pkgModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPkgModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-slate-200"
            >
              <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-slate-900">
                    {editingPkgId ? "Edit Tour Package" : "Add New Tour Package"}
                  </h2>
                  <p className="text-xs text-slate-600">
                    All fields sync directly with MongoDB.
                  </p>
                </div>
                <button
                  onClick={() => setPkgModalOpen(false)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  savePackage.mutate();
                }}
                className="p-6 space-y-6"
              >
                {pkgError && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                    {pkgError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Package Title *
                    </label>
                    <input
                      required
                      value={pkgForm.title}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, title: e.target.value })
                      }
                      placeholder="e.g. Amalfi Coast Coastal Escape"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30cf77]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Destination *
                    </label>
                    <select
                      required
                      value={pkgForm.destination}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, destination: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                    >
                      <option value="">Select destination</option>
                      {destinations.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name} ({d.country})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Location Label *
                    </label>
                    <input
                      required
                      value={pkgForm.locationLabel}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          locationLabel: e.target.value,
                        })
                      }
                      placeholder="e.g. Positano & Capri, Italy"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Category
                    </label>
                    <select
                      value={pkgForm.category}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          category: e.target.value as TourPackage["category"],
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                    >
                      <option value="luxury">Luxury</option>
                      <option value="honeymoon">Honeymoon</option>
                      <option value="adventure">Adventure</option>
                      <option value="family">Family</option>
                      <option value="cultural">Cultural</option>
                      <option value="beach">Beach</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Region
                    </label>
                    <select
                      value={pkgForm.region}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          region: e.target.value as TourPackage["region"],
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                    >
                      <option value="domestic">Domestic (India)</option>
                      <option value="international">International</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Price (INR) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={pkgForm.price}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, price: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Discount Price (optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={pkgForm.discountPrice}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          discountPrice: e.target.value,
                        })
                      }
                      placeholder="Leave blank if no discount"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Days
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={pkgForm.durationDays}
                        onChange={(e) =>
                          setPkgForm({
                            ...pkgForm,
                            durationDays: Number(e.target.value),
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nights
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={pkgForm.durationNights}
                        onChange={(e) =>
                          setPkgForm({
                            ...pkgForm,
                            durationNights: Number(e.target.value),
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Difficulty
                    </label>
                    <select
                      value={pkgForm.difficulty}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          difficulty: e.target
                            .value as TourPackage["difficulty"],
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
                    >
                      <option value="easy">Easy</option>
                      <option value="moderate">Moderate</option>
                      <option value="challenging">Challenging</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cover Image URL *
                    </label>
                    <input
                      required
                      value={pkgForm.coverImage}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, coverImage: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Short Summary *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={pkgForm.summary}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, summary: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Overview
                    </label>
                    <textarea
                      rows={3}
                      value={pkgForm.overview}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, overview: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Included (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={pkgForm.includedText}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, includedText: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Excluded (one per line)
                    </label>
                    <textarea
                      rows={3}
                      value={pkgForm.excludedText}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, excludedText: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Departure Dates (comma-separated YYYY-MM-DD)
                    </label>
                    <input
                      value={pkgForm.departureDatesText}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          departureDatesText: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hotel Name
                    </label>
                    <input
                      value={pkgForm.hotelName}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, hotelName: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hotel Stars
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={pkgForm.hotelStars}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          hotelStars: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {/* Flags */}
                <div className="flex flex-wrap gap-5 pt-1">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pkgForm.featured}
                      onChange={(e) =>
                        setPkgForm({ ...pkgForm, featured: e.target.checked })
                      }
                      className="accent-[#30cf77] w-4 h-4"
                    />
                    Featured on Home
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pkgForm.bestSeller}
                      onChange={(e) =>
                        setPkgForm({
                          ...pkgForm,
                          bestSeller: e.target.checked,
                        })
                      }
                      className="accent-[#30cf77] w-4 h-4"
                    />
                    Best Seller Badge
                  </label>
                </div>

                {/* Itinerary builder */}
                <div className="border-t border-slate-200 pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-slate-900">
                      Day-by-Day Itinerary
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setPkgForm({
                          ...pkgForm,
                          itinerary: [
                            ...pkgForm.itinerary,
                            {
                              day: pkgForm.itinerary.length + 1,
                              title: "",
                              description: "",
                              meals: "Breakfast",
                              stay: "",
                            },
                          ],
                        })
                      }
                      className="text-xs font-semibold text-[#30cf77] hover:text-[#14532d] inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Day
                    </button>
                  </div>
                  {pkgForm.itinerary.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 bg-[#f6f9f7] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#30cf77]">
                          Day {idx + 1}
                        </span>
                        {pkgForm.itinerary.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPkgForm({
                                ...pkgForm,
                                itinerary: pkgForm.itinerary.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-xs text-rose-600 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        placeholder="Day title"
                        value={item.title}
                        onChange={(e) => {
                          const next = [...pkgForm.itinerary];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setPkgForm({ ...pkgForm, itinerary: next });
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={2}
                        placeholder="Day description"
                        value={item.description}
                        onChange={(e) => {
                          const next = [...pkgForm.itinerary];
                          next[idx] = {
                            ...next[idx],
                            description: e.target.value,
                          };
                          setPkgForm({ ...pkgForm, itinerary: next });
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  ))}
                </div>

                <div className="sticky bottom-0 bg-white/95 backdrop-blur-md pt-4 border-t border-slate-200 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setPkgModalOpen(false)}
                    className="px-5 py-2.5 rounded-full border border-slate-200 text-sm font-medium text-slate-700 hover:bg-[#eefdf4]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savePackage.isPending}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold shadow-md hover:shadow-lg disabled:opacity-60"
                  >
                    {savePackage.isPending
                      ? "Saving..."
                      : editingPkgId
                      ? "Save Changes"
                      : "Create Package"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
