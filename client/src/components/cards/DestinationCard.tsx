import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Destination } from "../../types";
import { formatCurrency } from "../../utils/format";

export default function DestinationCard({
  destination,
  className = "",
}: {
  destination: Destination;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      className={className}
    >
      <Link
        to={`/packages?q=${encodeURIComponent(destination.name)}`}
        className="group relative rounded-2xl overflow-hidden bg-slate-100 aspect-[4/5] block shadow-md hover:shadow-xl hover:ring-4 hover:ring-[#c5f8dc] transition-all duration-300 h-full"
      >
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151d3f]/90 via-[#151d3f]/20 to-transparent" />

        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#c5f8dc] text-slate-900 shadow-sm">
            {destination.region}
          </span>
        </div>

        <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#30cf77] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
          <ArrowUpRight className="w-4 h-4" />
        </div>

        <div className="absolute bottom-0 inset-x-0 p-5 text-white">
          <div className="flex items-center gap-1.5 text-xs text-[#c5f8dc] font-semibold mb-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>{destination.country}</span>
          </div>
          <h3 className="font-poppins text-2xl font-bold leading-tight text-white">
            {destination.name}
          </h3>
          {destination.tagline && (
            <p className="text-xs text-white/85 mt-1 line-clamp-1">
              {destination.tagline}
            </p>
          )}
          <div className="mt-3 pt-3 border-t border-white/20 flex items-center justify-between text-xs">
            <span className="text-white/80">Starting from</span>
            <span className="font-bold text-sm text-[#47da93]">
              {formatCurrency(destination.startingPrice)}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
