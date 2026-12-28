import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { useAuthStore } from "../../store/authStore";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/destinations", label: "Destinations" },
  { to: "/packages", label: "Packages" },
  { to: "/blog", label: "Blog" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "glass-mint border-b border-[#30cf77]/25 shadow-sm"
          : "bg-[#c5f8dc]"
      }`}
    >
      <nav className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4 md:px-8">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="font-poppins font-black text-2xl text-slate-900 tracking-tight">
            Trivago<span className="text-[#30cf77]">.</span>
          </span>
        </Link>

        <ul className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active =
              item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={`relative px-4 py-2 rounded-full text-sm font-bold font-albert transition-colors ${
                    active
                      ? "text-[#151d3f]"
                      : "text-slate-800 hover:text-[#219c58]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="trivago-nav-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-white shadow-sm -z-0"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#151d3f] text-white text-xs font-bold hover:opacity-90 transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-slate-900 text-sm font-bold shadow-sm hover:bg-slate-50 transition"
              >
                <UserIcon className="w-4 h-4 text-[#30cf77]" />
                {user.name.split(" ")[0]}
              </Link>
              <button
                onClick={handleLogout}
                title="Log out"
                className="p-2 rounded-full bg-white/70 text-slate-700 hover:text-rose-600 hover:bg-white transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="text-slate-900 font-bold text-sm px-4 py-2 hover:text-[#219c58] transition"
              >
                Register
              </Link>
              <Link
                to="/login"
                className="bg-[#30cf77] hover:bg-[#28b868] text-white text-sm font-bold py-2.5 px-7 rounded-full shadow-md shadow-[#30cf77]/30 transition hover:-translate-y-0.5"
              >
                Login
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((s) => !s)}
          className="md:hidden p-2 rounded-lg text-slate-900 hover:bg-white/50"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-[#c5f8dc] border-t border-[#30cf77]/20 px-6"
          >
            <div className="py-4 space-y-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="block py-2 font-bold text-slate-900 hover:text-[#219c58]"
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-3 border-t border-slate-900/10 flex flex-col gap-2">
                {user ? (
                  <>
                    {user.role === "admin" && (
                      <Link
                        to="/admin"
                        onClick={() => setOpen(false)}
                        className="py-2 font-bold text-[#151d3f]"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <Link
                      to="/dashboard"
                      onClick={() => setOpen(false)}
                      className="py-2 font-bold text-slate-900"
                    >
                      Dashboard ({user.name.split(" ")[0]})
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="text-left py-2 font-bold text-rose-600"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      onClick={() => setOpen(false)}
                      className="py-2.5 text-center rounded-full bg-white text-slate-900 font-bold"
                    >
                      Register
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="py-2.5 text-center rounded-full bg-[#30cf77] text-white font-bold"
                    >
                      Login
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
