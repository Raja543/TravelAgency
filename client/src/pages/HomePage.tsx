import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Compass,
  Copy,
  Gem,
  Heart,
  Landmark,
  Search,
  Star,
  Sun,
  Tag,
  Users,
} from "lucide-react";
import { api } from "../services/api";
import { toast } from "../store/toastStore";
import DestinationCard from "../components/cards/DestinationCard";
import PackageCard from "../components/cards/PackageCard";
import { CardSkeleton, SectionHeading } from "../components/common/UI";
import { Reveal, StaggerGrid, StaggerItem } from "../components/common/Motion";

const partners = [
  { src: "/assets/images/mondaylogo.png", alt: "monday.com" },
  { src: "/assets/images/paypal-logo.png", alt: "PayPal" },
  { src: "/assets/images/travelloka-logo.png", alt: "Traveloka" },
  { src: "/assets/images/tokopedia-logo.png", alt: "Tokopedia" },
  { src: "/assets/images/slack-logo.webp", alt: "Slack" },
];

const testimonials = [
  {
    name: "Priya & Dev Malhotra",
    role: "Santorini Escape",
    info: "Everything felt effortless from airport pickup to our sunset caldera cruise. Easily the best trip we have taken with Trivago!",
  },
  {
    name: "Rohan Deshmukh",
    role: "Ladakh Adventure",
    info: "Smooth logistics across Khardung La and Pangong Lake. Our guides and stays were fantastic throughout the entire journey.",
  },
  {
    name: "Meera Subramanian",
    role: "Kyoto Cultural Tour",
    info: "Early-morning bamboo groves, serene temples, and great food recommendations. Trivago planned every detail warmly.",
  },
];

const tripStyles = [
  { id: "honeymoon", label: "Honeymoon", desc: "Romantic escapes", icon: Heart },
  { id: "adventure", label: "Adventure", desc: "Peaks & treks", icon: Compass },
  { id: "family", label: "Family", desc: "All-age holidays", icon: Users },
  { id: "luxury", label: "Luxury", desc: "Boutique stays", icon: Gem },
  { id: "cultural", label: "Cultural", desc: "Heritage & food", icon: Landmark },
  { id: "beach", label: "Beach", desc: "Sun & lagoons", icon: Sun },
];

const promoDeals = [
  { code: "TRIVAGO10", badge: "10% OFF", label: "All domestic & international tours", min: "Min ₹15,000" },
  { code: "HONEYMOON15", badge: "15% OFF", label: "Couple & honeymoon packages", min: "Min ₹50,000" },
  { code: "WELCOME500", badge: "₹500 OFF", label: "Instant flat discount on first trip", min: "Min ₹10,000" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");
  const navigate = useNavigate();

  const { data: destinations = [], isLoading: loadingDest } = useQuery({
    queryKey: ["destinations", "featured"],
    queryFn: () => api.getDestinations({ featured: "true" }),
  });

  const { data: packages = [], isLoading: loadingPkg } = useQuery({
    queryKey: ["packages", "home"],
    queryFn: () => api.getPackages(),
  });

  const featuredPackages = packages.filter((p) => p.featured).slice(0, 3);
  const suggestions = searchTerm.trim()
    ? destinations
        .filter((d) =>
          `${d.name} ${d.country}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        )
        .slice(0, 4)
    : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    if (regionFilter !== "all") params.set("region", regionFilter);
    navigate(`/packages?${params.toString()}`);
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. Modern Split Trivago Hero */}
      <section className="relative bg-gradient-to-br from-[#c5f8dc] via-[#d7fbe7] to-[#eefdf4] pt-10 pb-16 md:pt-16 md:pb-24 px-6 md:px-12 overflow-hidden">
        {/* Soft decorative ambient blobs & subtle leaf */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#30cf77]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-white/60 blur-3xl pointer-events-none" />
        <img
          src="/assets/images/leaf.png"
          alt=""
          className="w-40 h-auto absolute bottom-6 left-0 opacity-45 pointer-events-none hidden lg:block animate-float-gentle"
        />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left: Headline, Search & Actions */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 text-[#151d3f] text-xs font-bold uppercase tracking-wider shadow-sm border border-[#30cf77]/25 mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#30cf77] animate-pulse" />
              300+ Curated Domestic & International Tours
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease }}
              className="font-poppins text-4xl sm:text-5xl xl:text-[62px] font-black text-[#151d3f] leading-[1.08] tracking-tight"
            >
              It's a Big World Out There,{" "}
              <span className="text-[#219c58]">Go Explore.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease }}
              className="mt-5 text-base sm:text-lg text-slate-700 max-w-xl mx-auto lg:mx-0 font-albert leading-relaxed"
            >
              Handpicked stays, effortless itineraries, and transparent booking
              for your next domestic getaway or international escape.
            </motion.p>

            {/* Search Bar */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease }}
              onSubmit={handleSearch}
              className="mt-8 max-w-2xl mx-auto lg:mx-0 bg-white rounded-2xl md:rounded-full p-2 shadow-[0_18px_45px_rgba(21,29,63,0.12)] border border-white flex flex-col md:flex-row items-stretch md:items-center gap-2 text-left relative z-20"
            >
              <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5">
                <Search className="w-5 h-5 text-[#30cf77] shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Where to? (Santorini, Ladakh, Bali...)"
                  className="w-full text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <div className="hidden md:block h-7 w-px bg-slate-200" />
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="px-3 py-2 text-sm font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="all">All regions</option>
                <option value="domestic">Domestic</option>
                <option value="international">International</option>
              </select>
              <button
                type="submit"
                className="px-7 py-3 rounded-xl md:rounded-full bg-[#30cf77] hover:bg-[#28b868] text-white text-sm font-bold shadow-md shadow-[#30cf77]/30 transition shrink-0"
              >
                Search
              </button>

              <AnimatePresence>
                {suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute left-3 right-3 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-30"
                  >
                    {suggestions.map((d) => (
                      <button
                        key={d._id}
                        type="button"
                        onClick={() =>
                          navigate(`/packages?q=${encodeURIComponent(d.name)}`)
                        }
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#eefdf4] text-left transition-colors"
                      >
                        <img
                          src={d.image}
                          alt={d.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {d.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {d.country} • {d.region}
                          </p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.form>

            {/* CTA Buttons & Trust Row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.32, ease }}
              className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 bg-[#151d3f] hover:bg-[#1f2a57] text-white font-albert font-bold text-sm py-3 px-7 rounded-full shadow-md transition hover:-translate-y-0.5"
              >
                Explore Packages
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/destinations"
                className="bg-white hover:bg-slate-50 text-slate-900 font-albert font-bold text-sm py-3 px-7 rounded-full shadow-sm border border-slate-200/80 transition hover:-translate-y-0.5"
              >
                View Destinations
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.42 }}
              className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-slate-700"
            >
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                4.9/5 Traveller Rating
              </span>
              <span className="text-slate-400">•</span>
              <span>400K+ Happy Travellers</span>
              <span className="text-slate-400">•</span>
              <span>24/7 Support</span>
            </motion.div>
          </div>

          {/* Right: Editorial Hero Photo + Floating Cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18, ease }}
            className="lg:col-span-5 relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="relative rounded-[2rem] overflow-hidden shadow-[0_28px_70px_rgba(21,29,63,0.22)] ring-8 ring-white/70 aspect-[4/5] bg-slate-200">
              <img
                src="https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1200&q=85"
                alt="Turquoise tropical beach getaway"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151d3f]/45 via-transparent to-transparent" />
            </div>

            {/* Floating Rating Pill */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -right-2 sm:-right-5 bg-white rounded-2xl px-4 py-3 shadow-xl border border-[#c5f8dc] flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-[#eefdf4] flex items-center justify-center">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              </div>
              <div className="leading-tight">
                <p className="font-poppins font-black text-slate-900 text-base">
                  4.9 / 5
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  12k+ Reviews
                </p>
              </div>
            </motion.div>

            {/* Floating Featured Escape Card */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-5 -left-2 sm:-left-6 bg-white rounded-2xl p-3 shadow-xl border border-[#c5f8dc] flex items-center gap-3 max-w-[260px]"
            >
              <img
                src="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=200&q=80"
                alt="Santorini"
                className="w-14 h-14 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#30cf77]">
                  Trending Now
                </p>
                <p className="font-poppins font-bold text-sm text-slate-900 truncate">
                  Santorini, Greece
                </p>
                <p className="text-xs font-semibold text-slate-500">
                  From <span className="text-[#151d3f] font-bold">₹92,000</span>
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 2. Partner Logos Strip (from original demo) */}
      <section className="bg-white py-8 px-6 border-b border-slate-100">
        <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 items-center justify-items-center">
          {partners.map((logo) => (
            <img
              key={logo.alt}
              src={logo.src}
              alt={logo.alt}
              className="h-9 md:h-11 w-auto object-contain opacity-85 hover:opacity-100 transition"
            />
          ))}
        </div>
      </section>

      {/* 2b. Browse by Trip Style */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 pt-16 pb-8">
        <Reveal>
          <SectionHeading
            eyebrow="Browse by Style"
            title="Find a trip that fits your mood"
            align="center"
          />
        </Reveal>
        <div className="mt-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {tripStyles.map((style) => (
            <Link
              key={style.id}
              to={`/packages?category=${style.id}`}
              className="group rounded-2xl border-2 border-slate-100 bg-white p-5 text-center hover:border-[#30cf77] hover:bg-[#eefdf4] hover:-translate-y-1 transition-all shadow-sm"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#e2ffef] text-[#219c58] group-hover:bg-[#30cf77] group-hover:text-white flex items-center justify-center mx-auto mb-3 transition-colors">
                <style.icon className="w-5 h-5" />
              </div>
              <p className="font-poppins font-bold text-sm text-slate-900">
                {style.label}
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">{style.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 2c. Exclusive Click-to-Copy Deals */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promoDeals.map((deal) => (
            <button
              key={deal.code}
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(deal.code);
                toast.success(`Coupon ${deal.code} copied! Apply it at checkout.`);
              }}
              className="group text-left rounded-2xl border-2 border-dashed border-[#47da93] bg-[#eefdf4] hover:bg-[#e2ffef] p-5 flex items-center justify-between gap-4 transition-colors"
            >
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#30cf77] text-white text-[10px] font-bold uppercase tracking-wider">
                  <Tag className="w-3 h-3" /> {deal.badge}
                </span>
                <p className="font-poppins font-black text-lg text-[#151d3f] mt-2 tracking-wide">
                  {deal.code}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {deal.label} • {deal.min}
                </p>
              </div>
              <span className="w-10 h-10 rounded-xl bg-white border border-[#c5f8dc] text-[#219c58] group-hover:bg-[#30cf77] group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-sm">
                <Copy className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Sweet Memories Split Section (from original demo) */}
      <section className="trivago-mint-grad py-16 md:py-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <Reveal className="md:w-1/2">
            <img
              src="/assets/images/travel2.webp"
              alt="Sweet travel memories"
              className="w-full h-auto rounded-2xl shadow-xl"
            />
          </Reveal>
          <Reveal delay={0.12} className="md:w-1/2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#30cf77] mb-2">
              Why Trivago
            </p>
            <h2 className="font-poppins text-3xl md:text-5xl font-bold text-slate-900 leading-tight">
              Sweet Memories come to life again
            </h2>
            <p className="mt-4 text-slate-600 text-base md:text-lg leading-relaxed">
              From handpicked boutique stays to seamless transfers and local
              guides, we craft domestic and international journeys that feel
              effortless from day one.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-[#c5f8dc]">
                <p className="text-2xl md:text-4xl font-black text-[#3fb374]">10</p>
                <p className="text-xs md:text-sm font-bold text-slate-800 mt-1">
                  Years
                </p>
                <p className="text-xs text-slate-500">Experience</p>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-[#c5f8dc]">
                <p className="text-2xl md:text-4xl font-black text-[#3fb374]">
                  300+
                </p>
                <p className="text-xs md:text-sm font-bold text-slate-800 mt-1">
                  Destinations
                </p>
                <p className="text-xs text-slate-500">Booked</p>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center shadow-sm border border-[#c5f8dc]">
                <p className="text-2xl md:text-4xl font-black text-[#3fb374]">
                  400K
                </p>
                <p className="text-xs md:text-sm font-bold text-slate-800 mt-1">
                  Users
                </p>
                <p className="text-xs text-slate-500">Visited</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Popular Destinations (MongoDB live data) */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Top Destinations"
            title="Popular places to explore"
            subtitle="Discover our most-loved domestic Indian retreats and international escapes."
            action={
              <Link
                to="/destinations"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#219c58] hover:underline"
              >
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        </Reveal>
        <StaggerGrid className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loadingDest
            ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
            : destinations.slice(0, 4).map((d) => (
                <StaggerItem key={d._id}>
                  <DestinationCard destination={d} />
                </StaggerItem>
              ))}
        </StaggerGrid>
      </section>

      {/* 5. Explore the Beauty Mint Showcase (from original demo) */}
      <section className="bg-[#caefdd] py-16 md:py-24 px-6 md:px-16">
        <div className="max-w-6xl mx-auto text-center">
          <Reveal>
            <h2 className="font-poppins text-3xl md:text-6xl font-bold text-slate-900">
              Explore the beauty of the world
            </h2>
            <p className="mt-4 text-slate-700 max-w-2xl mx-auto text-base md:text-lg">
              Apply promo code <span className="font-bold text-[#151d3f]">TRIVAGO10</span>{" "}
              at checkout to enjoy 10% off your next adventure.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <img
              src="/assets/images/travel.jpeg"
              alt="Explore the beauty"
              className="mt-8 w-full max-h-[480px] object-cover rounded-2xl shadow-xl"
            />
          </Reveal>
        </div>
      </section>

      {/* 6. Featured Tour Packages (MongoDB live data) */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Tour Packages"
            title="Featured holiday deals"
            subtitle="Complete packages with stays, transfers, and day-by-day itineraries."
            action={
              <Link
                to="/packages"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#30cf77] text-white text-sm font-bold hover:bg-[#28b868] transition"
              >
                Browse Packages <ArrowRight className="w-4 h-4" />
              </Link>
            }
          />
        </Reveal>
        <StaggerGrid className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {loadingPkg
            ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
            : featuredPackages.map((pkg) => (
                <StaggerItem key={pkg._id} className="h-full">
                  <PackageCard pkg={pkg} />
                </StaggerItem>
              ))}
        </StaggerGrid>
      </section>

      {/* 7. Testimonials (original mint + leaves design) */}
      <section className="bg-[#e2ffef] py-16 md:py-24 px-6 relative overflow-hidden">
        <img
          src="/assets/images/leaf.png"
          alt=""
          className="w-36 h-auto absolute top-0 left-0 rotate-90 hidden md:block opacity-80"
        />
        <img
          src="/assets/images/leaf.png"
          alt=""
          className="w-36 h-auto absolute bottom-0 right-0 -rotate-90 hidden md:block opacity-80"
        />
        <div className="max-w-6xl mx-auto relative z-10">
          <Reveal className="text-center">
            <h2 className="font-poppins text-3xl md:text-5xl font-bold text-slate-900">
              What Our Customers Say?
            </h2>
            <p className="mt-3 text-slate-700 font-semibold">
              Trusted by thousands of happy travellers across India & worldwide.
            </p>
          </Reveal>
          <StaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-7">
            {testimonials.map((t) => (
              <StaggerItem key={t.name}>
                <div className="bg-white rounded-2xl p-7 shadow-lg border border-[#c5f8dc] h-full flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <p className="text-slate-700 leading-relaxed">"{t.info}"</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <p className="font-poppins font-bold text-slate-900">
                      {t.name}
                    </p>
                    <p className="text-xs font-semibold text-[#30cf77]">
                      {t.role}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 8. Subscription Plans (from original demo) */}
      <section className="trivago-mint-grad-2 py-16 md:py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center">
            <h2 className="font-poppins text-3xl md:text-5xl font-bold text-slate-900">
              Choose The Plan That Suits You
            </h2>
            <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
              Unlock member-only deals, priority concierge support, and exclusive
              travel guides.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-white rounded-2xl p-8 shadow-xl border-2 border-transparent hover:border-[#44c57e] transition-all"
            >
              <h3 className="font-poppins text-3xl font-bold text-center">
                Standard Plan
              </h3>
              <div className="text-center my-4">
                <p className="text-5xl font-bold text-[#44d686]">₹0</p>
                <p className="text-sm font-semibold text-[#44d686]">/ Month</p>
              </div>
              <ul className="space-y-3 my-6 text-slate-700">
                {[
                  "Access to curated travel guides",
                  "Standard booking support",
                  "Exclusive monthly newsletter",
                ].map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5">
                    <Check className="w-5 h-5 text-[#44d686] shrink-0" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="block w-full text-center bg-[#37cd7b] hover:bg-[#21ac60] text-white font-bold py-3 rounded-full transition"
              >
                Get Started
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -5 }}
              className="bg-[#151d3f] text-white rounded-2xl p-8 shadow-xl border-2 border-[#30cf77] transition-all"
            >
              <h3 className="font-poppins text-3xl font-bold text-center text-white">
                Premium Plan
              </h3>
              <div className="text-center my-4">
                <p className="text-5xl font-bold text-[#47da93]">₹1,499</p>
                <p className="text-sm font-semibold text-[#c5f8dc]">/ Month</p>
              </div>
              <ul className="space-y-3 my-6 text-slate-200">
                {[
                  "Access to premium itineraries",
                  "24/7 priority WhatsApp concierge",
                  "Exclusive early-bird travel deals",
                  "Free date rescheduling perks",
                ].map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5">
                    <Check className="w-5 h-5 text-[#47da93] shrink-0" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/packages"
                className="block w-full text-center bg-[#30cf77] hover:bg-[#28b868] text-white font-bold py-3 rounded-full transition"
              >
                Explore Packages
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
