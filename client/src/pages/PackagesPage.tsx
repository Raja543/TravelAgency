import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { GitCompareArrows, Search, Star, X } from "lucide-react";
import { api } from "../services/api";
import { useAuthStore } from "../store/authStore";
import { toast } from "../store/toastStore";
import PackageCard from "../components/cards/PackageCard";
import { CardSkeleton, EmptyState, SectionHeading } from "../components/common/UI";
import { formatCurrency } from "../utils/format";
import type { TourPackage } from "../types";

const categories = [
  "all",
  "honeymoon",
  "adventure",
  "family",
  "luxury",
  "cultural",
  "beach",
];

export default function PackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [region, setRegion] = useState(searchParams.get("region") || "all");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [difficulty, setDifficulty] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxDays, setMaxDays] = useState("");
  const [sort, setSort] = useState("featured");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const { user } = useAuthStore();
  const qc = useQueryClient();

  const params: Record<string, string> = {};
  if (q.trim()) params.q = q.trim();
  if (region !== "all") params.region = region;
  if (category !== "all") params.category = category;
  if (difficulty !== "all") params.difficulty = difficulty;
  if (maxPrice) params.maxPrice = maxPrice;
  if (maxDays) params.maxDays = maxDays;
  if (sort) params.sort = sort;

  const { data: packages = [], isLoading } = useQuery({
    queryKey: ["packages", params],
    queryFn: () => api.getPackages(params),
  });

  const { data: wishlist = [] } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.getWishlist(),
    enabled: Boolean(user),
  });

  const wishlistIds = new Set(wishlist.map((w) => w._id));

  const toggleSave = useMutation({
    mutationFn: (id: string) => api.toggleWishlist(id),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(
        res.saved ? "Saved to your wishlist!" : "Removed from wishlist"
      );
    },
  });

  const toggleCompare = (pkg: TourPackage) => {
    setCompareIds((prev) => {
      if (prev.includes(pkg._id)) return prev.filter((id) => id !== pkg._id);
      if (prev.length >= 3) {
        toast.info("You can compare up to 3 packages at a time.");
        return prev;
      }
      return [...prev, pkg._id];
    });
  };

  const comparedPackages = packages.filter((p) => compareIds.includes(p._id));

  const clearFilters = () => {
    setQ("");
    setRegion("all");
    setCategory("all");
    setDifficulty("all");
    setMaxPrice("");
    setMaxDays("");
    setSearchParams({});
  };

  const activeChips: { label: string; clear: () => void }[] = [];
  if (q.trim()) activeChips.push({ label: `Search: "${q.trim()}"`, clear: () => setQ("") });
  if (region !== "all") activeChips.push({ label: `Region: ${region}`, clear: () => setRegion("all") });
  if (category !== "all") activeChips.push({ label: `Style: ${category}`, clear: () => setCategory("all") });
  if (difficulty !== "all") activeChips.push({ label: `Difficulty: ${difficulty}`, clear: () => setDifficulty("all") });
  if (maxPrice) activeChips.push({ label: `Under ${formatCurrency(Number(maxPrice))}`, clear: () => setMaxPrice("") });
  if (maxDays) activeChips.push({ label: `Up to ${maxDays} days`, clear: () => setMaxDays("") });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 pb-28">
      <SectionHeading
        eyebrow="Tour Packages"
        title="Curated holidays for every pace"
        subtitle="Filter by style, region, budget, or difficulty. Select up to 3 packages to compare side by side."
      />

      {/* Category pills */}
      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all border ${
              category === cat
                ? "bg-[#30cf77] text-white border-[#30cf77] shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:border-[#30cf77]"
            }`}
          >
            {cat === "all" ? "All styles" : cat}
          </button>
        ))}
      </div>

      {/* Filters bar */}
      <div className="mt-5 rounded-2xl border border-slate-200 bg-[#eefdf4]/60 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#30cf77] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search package or destination..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#30cf77]"
          />
        </div>

        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="all">All regions</option>
          <option value="domestic">Domestic (India)</option>
          <option value="international">International</option>
        </select>

        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="">Any budget</option>
          <option value="30000">Under ₹30,000</option>
          <option value="60000">Under ₹60,000</option>
          <option value="100000">Under ₹1,00,000</option>
          <option value="150000">Under ₹1,50,000</option>
        </select>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="all">Any difficulty</option>
          <option value="easy">Easy</option>
          <option value="moderate">Moderate</option>
          <option value="challenging">Challenging</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="featured">Recommended</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="duration">Shortest duration</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      {/* Active Filter Chips */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-500 font-medium">
            Showing <strong className="text-slate-900">{packages.length}</strong> packages
          </span>
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#c5f8dc] text-[#14532d] font-semibold hover:bg-[#b0f3cd] transition"
            >
              {chip.label}
              <X className="w-3 h-3" />
            </button>
          ))}
          {activeChips.length > 0 && (
            <button
              onClick={clearFilters}
              className="text-rose-600 font-semibold hover:underline ml-1"
            >
              Clear all
            </button>
          )}
        </div>

        <select
          value={maxDays}
          onChange={(e) => setMaxDays(e.target.value)}
          className="bg-transparent text-slate-600 font-semibold focus:outline-none cursor-pointer"
        >
          <option value="">Any duration</option>
          <option value="5">Up to 5 days</option>
          <option value="6">Up to 6 days</option>
          <option value="7">Up to 7 days</option>
        </select>
      </div>

      <div className="mt-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : packages.length === 0 ? (
          <EmptyState
            title="No packages found"
            description="Adjust your filters or explore another region."
            action={
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 rounded-full bg-[#30cf77] text-white text-sm font-bold"
              >
                Reset filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => {
              const selected = compareIds.includes(pkg._id);
              return (
                <div key={pkg._id} className="flex flex-col">
                  <PackageCard
                    pkg={pkg}
                    saved={wishlistIds.has(pkg._id)}
                    onToggleSave={user ? (id) => toggleSave.mutate(id) : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => toggleCompare(pkg)}
                    className={`mt-2 self-end inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                      selected
                        ? "bg-[#151d3f] text-white border-[#151d3f]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-[#30cf77] hover:text-[#219c58]"
                    }`}
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    {selected ? "Added to compare" : "Compare"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Compare Bar */}
      <AnimatePresence>
        {compareIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 left-6 z-40 bg-[#151d3f] text-white rounded-full px-5 py-3 shadow-2xl flex items-center gap-4 border border-[#30cf77]/40"
          >
            <span className="text-xs sm:text-sm font-semibold">
              {compareIds.length} selected to compare
            </span>
            <button
              onClick={() => setCompareOpen(true)}
              disabled={compareIds.length < 2}
              className="px-4 py-1.5 rounded-full bg-[#30cf77] text-white text-xs font-bold disabled:opacity-50"
            >
              Compare Now
            </button>
            <button
              onClick={() => setCompareIds([])}
              className="text-xs text-slate-300 hover:text-white"
            >
              Clear
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compare Modal */}
      <AnimatePresence>
        {compareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setCompareOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[88vh] overflow-auto rounded-3xl bg-white shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-poppins text-2xl font-bold text-slate-900">
                  Compare Packages
                </h2>
                <button
                  onClick={() => setCompareOpen(false)}
                  className="p-2 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr>
                    <th className="p-3 w-36 text-xs uppercase text-slate-500">Feature</th>
                    {comparedPackages.map((p) => (
                      <th key={p._id} className="p-3 align-top">
                        <img
                          src={p.coverImage}
                          alt={p.title}
                          className="w-full h-28 object-cover rounded-xl mb-2"
                        />
                        <p className="font-poppins font-bold text-slate-900">
                          {p.title}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3 font-semibold text-slate-600">Price</td>
                    {comparedPackages.map((p) => (
                      <td key={p._id} className="p-3 font-bold text-[#219c58]">
                        {formatCurrency(p.discountPrice || p.price)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600">Duration</td>
                    {comparedPackages.map((p) => (
                      <td key={p._id} className="p-3">
                        {p.durationDays} Days / {p.durationNights} Nights
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600">Region & Style</td>
                    {comparedPackages.map((p) => (
                      <td key={p._id} className="p-3 capitalize">
                        {p.region} • {p.category}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600">Difficulty</td>
                    {comparedPackages.map((p) => (
                      <td key={p._id} className="p-3 capitalize">{p.difficulty}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600">Rating</td>
                    {comparedPackages.map((p) => (
                      <td key={p._id} className="p-3">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {p.rating.toFixed(1)}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-slate-600">Hotel</td>
                    {comparedPackages.map((p) => (
                      <td key={p._id} className="p-3 text-slate-600">
                        {p.hotelInfo?.name || "Boutique Stay"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3" />
                    {comparedPackages.map((p) => (
                      <td key={p._id} className="p-3">
                        <Link
                          to={`/packages/${p.slug}`}
                          onClick={() => setCompareOpen(false)}
                          className="inline-block px-4 py-2 rounded-full bg-[#30cf77] text-white text-xs font-bold"
                        >
                          View Details
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
