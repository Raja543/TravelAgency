import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { ArrowUp, MessageCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ToastContainer from "../common/ToastContainer";

export default function Layout() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />

      {/* Floating WhatsApp & Back-to-top actions */}
      <div className="fixed bottom-6 right-5 z-40 flex flex-col items-center gap-2.5">
        <AnimatePresence>
          {showTop && (
            <motion.button
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="w-11 h-11 rounded-full bg-white text-[#151d3f] border border-slate-200 shadow-lg flex items-center justify-center hover:border-[#30cf77] hover:text-[#219c58] transition"
            >
              <ArrowUp className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
        <a
          href="https://wa.me/919820011223?text=Hi%20Trivago!%20I%20would%20love%20help%20planning%20a%20trip."
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="w-13 h-13 p-3.5 rounded-full bg-[#30cf77] hover:bg-[#28b868] text-white shadow-xl shadow-[#30cf77]/35 flex items-center justify-center hover:scale-105 transition"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      </div>
    </div>
  );
}
