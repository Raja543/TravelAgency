import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import HomePage from "./pages/HomePage";
import { useAuthStore } from "./store/authStore";

const DestinationsPage = lazy(() => import("./pages/DestinationsPage"));
const PackagesPage = lazy(() => import("./pages/PackagesPage"));
const PackageDetailsPage = lazy(() => import("./pages/PackageDetailsPage"));
const BookingPage = lazy(() => import("./pages/BookingPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
const LoginPage = lazy(() =>
  import("./pages/AuthPages").then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import("./pages/AuthPages").then((m) => ({ default: m.RegisterPage }))
);
const BlogListPage = lazy(() =>
  import("./pages/BlogPages").then((m) => ({ default: m.BlogListPage }))
);
const BlogDetailPage = lazy(() =>
  import("./pages/BlogPages").then((m) => ({ default: m.BlogDetailPage }))
);
const FaqPage = lazy(() =>
  import("./pages/SupportPages").then((m) => ({ default: m.FaqPage }))
);
const PolicyPage = lazy(() =>
  import("./pages/SupportPages").then((m) => ({ default: m.PolicyPage }))
);

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
      <div className="w-10 h-10 rounded-full border-4 border-[#c5f8dc] border-t-[#30cf77] animate-spin" />
      <p className="text-xs font-semibold text-slate-500 tracking-wide">
        Loading...
      </p>
    </div>
  );
}

function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
}) {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/packages/:slug" element={<PackageDetailsPage />} />
            <Route path="/booking/:slug" element={<BookingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route
              path="/privacy"
              element={
                <PolicyPage
                  title="Privacy Policy"
                  sections={[
                    {
                      heading: "Information We Collect",
                      body: "We collect only the details necessary to confirm your bookings, personalize trip recommendations, and communicate important itinerary updates.",
                    },
                    {
                      heading: "How We Protect Your Data",
                      body: "Account passwords are encrypted with bcrypt, API routes use JWT authentication, and payment flows are handled through secure checkout providers.",
                    },
                  ]}
                />
              }
            />
            <Route
              path="/terms"
              element={
                <PolicyPage
                  title="Terms & Conditions"
                  sections={[
                    {
                      heading: "Booking Confirmation",
                      body: "Bookings are confirmed upon receipt of payment and subject to hotel and activity availability at the time of confirmation.",
                    },
                    {
                      heading: "Travel Documentation",
                      body: "Travellers are responsible for valid passports, visas, and required permits for international departures.",
                    },
                  ]}
                />
              }
            />
            <Route
              path="/cancellation-policy"
              element={
                <PolicyPage
                  title="Cancellation & Refund Policy"
                  sections={[
                    {
                      heading: "30+ Days Before Departure",
                      body: "Eligible for a 90% refund or free one-time rescheduling to any available departure date.",
                    },
                    {
                      heading: "15 – 29 Days Before Departure",
                      body: "Eligible for a 50% refund of the total package cost.",
                    },
                    {
                      heading: "Less Than 14 Days",
                      body: "Non-refundable due to committed hotel and transfer reservations; rescheduling may be accommodated subject to partner availability.",
                    },
                  ]}
                />
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
