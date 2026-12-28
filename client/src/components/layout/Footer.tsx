import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#c5f8dc] font-albert text-slate-900 pt-12 pb-8 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-900/10">
        <div>
          <h3 className="text-2xl font-poppins font-black text-slate-900">
            Trivago<span className="text-[#28b868]">.</span>
          </h3>
          <p className="mt-2 text-sm text-slate-700 leading-relaxed">
            Your adventure awaits. Explore curated domestic & international tour
            packages built for unforgettable memories.
          </p>
        </div>

        <div>
          <h4 className="font-poppins font-bold text-sm uppercase tracking-wider mb-3">
            Explore
          </h4>
          <ul className="space-y-2 text-sm font-medium text-slate-700">
            <li><Link to="/destinations" className="hover:text-[#219c58]">Destinations</Link></li>
            <li><Link to="/packages" className="hover:text-[#219c58]">Tour Packages</Link></li>
            <li><Link to="/blog" className="hover:text-[#219c58]">Travel Blog</Link></li>
            <li><Link to="/about" className="hover:text-[#219c58]">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-poppins font-bold text-sm uppercase tracking-wider mb-3">
            Support
          </h4>
          <ul className="space-y-2 text-sm font-medium text-slate-700">
            <li><Link to="/faq" className="hover:text-[#219c58]">FAQ</Link></li>
            <li><Link to="/cancellation-policy" className="hover:text-[#219c58]">Cancellation Policy</Link></li>
            <li><Link to="/privacy" className="hover:text-[#219c58]">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#219c58]">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-poppins font-bold text-sm uppercase tracking-wider mb-3">
            Follow Us
          </h4>
          <div className="flex items-center gap-3">
            <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#30cf77] hover:bg-[#30cf77] hover:text-white transition shadow-sm">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#30cf77] hover:bg-[#30cf77] hover:text-white transition shadow-sm">
              <Twitter className="w-5 h-5" />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#30cf77] hover:bg-[#30cf77] hover:text-white transition shadow-sm">
              <Instagram className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-xs font-medium text-slate-700">
        © {new Date().getFullYear()} Trivago Travel Agency. All Rights Reserved.
      </p>
    </footer>
  );
}
