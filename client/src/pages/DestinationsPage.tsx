import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { api } from "../services/api";
import DestinationCard from "../components/cards/DestinationCard";
import { CardSkeleton, EmptyState, SectionHeading } from "../components/common/UI";

export default function DestinationsPage() {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("popularity");

  const params: Record<string, string> = {};
  if (q.trim()) params.q = q.trim();
  if (region !== "all") params.region = region;
  if (maxPrice) params.maxPrice = maxPrice;
  if (sort) params.sort = sort;

  const { data: destinations = [], isLoading } = useQuery({
    queryKey: ["destinations", params],
    queryFn: () => api.getDestinations(params),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <SectionHeading
        eyebrow="Explore the World"
        title="All Destinations"
        subtitle="Filter across domestic Indian retreats and international escapes curated for effortless travel."
      />

      <div className="mt-8 rounded-2xl border border-slate-200 bg-[#f6f9f7] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search destination or country..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#30cf77]"
          />
        </div>

        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#30cf77]"
        >
          <option value="all">All regions</option>
          <option value="domestic">Domestic (India)</option>
          <option value="international">International</option>
        </select>

        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#30cf77]"
        >
          <option value="">Any budget</option>
          <option value="30000">Under ₹30,000</option>
          <option value="60000">Under ₹60,000</option>
          <option value="100000">Under ₹1,00,000</option>
          <option value="150000">Under ₹1,50,000</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#30cf77]"
        >
          <option value="popularity">Most popular</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name">Alphabetical</option>
        </select>
      </div>

      <div className="mt-10">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : destinations.length === 0 ? (
          <EmptyState
            title="No destinations match your filters"
            description="Try clearing your search or expanding the price range."
            action={
              <button
                onClick={() => {
                  setQ("");
                  setRegion("all");
                  setMaxPrice("");
                }}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-medium"
              >
                Reset filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((d) => (
              <DestinationCard key={d._id} destination={d} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
