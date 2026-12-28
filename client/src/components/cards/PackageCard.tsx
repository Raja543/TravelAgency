import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Heart, MapPin, Star } from "lucide-react";
import type { TourPackage } from "../../types";
import { calcDiscountPercent, formatCurrency } from "../../utils/format";

export default function PackageCard({
  pkg,
  saved,
  onToggleSave,
}: {
  pkg: TourPackage;
  saved?: boolean;
  onToggleSave?: (id: string) => void;
}) {
  const discount = calcDiscountPercent(pkg.price, pkg.discountPrice);
  const displayPrice = pkg.discountPrice || pkg.price;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className="group rounded-2xl border-2 border-slate-100 hover:border-[#47da93] bg-white overflow-hidden flex flex-col shadow-md hover:shadow-xl transition-all duration-300 h-full"
    >
      <div className="relative h-56 overflow-hidden bg-[#eefdf4]">
        <Link to={`/packages/${pkg.slug}`}>
          <img
            src={pkg.coverImage}
            alt={pkg.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            loading="lazy"
          />
        </Link>

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold capitalize bg-white text-slate-900 shadow-sm">
            {pkg.category}
          </span>
          {discount > 0 && (
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#30cf77] text-white shadow-sm">
              {discount}% off
            </span>
          )}
        </div>

        {onToggleSave && (
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={(e) => {
              e.preventDefault();
              onToggleSave(pkg._id);
            }}
            aria-label="Save package"
            className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-colors ${
              saved
                ? "bg-rose-500 text-white"
                : "bg-white/95 text-slate-700 hover:bg-white"
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
          </motion.button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin className="w-3.5 h-3.5 text-[#30cf77]" />
            {pkg.locationLabel}
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-slate-800 bg-[#eefdf4] px-2 py-0.5 rounded-full">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {pkg.rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={`/packages/${pkg.slug}`}
          className="font-poppins text-lg font-bold text-slate-900 group-hover:text-[#219c58] transition-colors line-clamp-2"
        >
          {pkg.title}
        </Link>

        <p className="mt-2 text-sm text-slate-600 line-clamp-2 flex-1">
          {pkg.summary}
        </p>

        <div className="mt-4 flex items-center gap-3 text-xs text-slate-500 font-medium">
          <span className="inline-flex items-center gap-1 bg-[#e2ffef] text-[#14532d] px-2.5 py-1 rounded-full font-semibold">
            <Clock className="w-3 h-3" />
            {pkg.durationDays}D / {pkg.durationNights}N
          </span>
          <span className="capitalize">• {pkg.difficulty}</span>
          <span className="capitalize">• {pkg.region}</span>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <span className="block text-[11px] text-slate-500">Per traveller</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-[#30cf77]">
                {formatCurrency(displayPrice)}
              </span>
              {discount > 0 && (
                <span className="text-xs text-slate-400 line-through">
                  {formatCurrency(pkg.price)}
                </span>
              )}
            </div>
          </div>
          <Link
            to={`/packages/${pkg.slug}`}
            className="px-4 py-2 rounded-full bg-[#30cf77] hover:bg-[#28b868] text-white text-xs font-bold shadow-sm transition-colors"
          >
            Book Now
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
