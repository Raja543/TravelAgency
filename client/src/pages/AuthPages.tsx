import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { api } from "../services/api";
import { useAuthStore } from "../store/authStore";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const login = useMutation({
    mutationFn: () => api.login({ email, password }),
    onSuccess: (res) => {
      setAuth(res.user, res.token);
      navigate(res.user.role === "admin" ? "/admin" : "/dashboard");
    },
  });

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-serif text-3xl font-semibold text-slate-900">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to manage bookings, wishlists, and travel plans.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            login.mutate();
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30cf77]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30cf77]"
            />
          </div>
          {login.isError && (
            <p className="text-xs text-rose-600">
              {(login.error as Error).message}
            </p>
          )}
          <button
            type="submit"
            disabled={login.isPending}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold hover:brightness-110 transition-colors"
          >
            {login.isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-[11px] uppercase tracking-wider text-slate-600 font-semibold mb-2">
            Demo Credentials
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail("demo@trivago.com");
                setPassword("Demo@123");
              }}
              className="text-xs py-2 px-3 rounded-xl border border-slate-200 hover:bg-[#eefdf4] text-slate-700"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@trivago.com");
                setPassword("Admin@123");
              }}
              className="text-xs py-2 px-3 rounded-xl border border-slate-200 hover:bg-[#eefdf4] text-slate-700"
            >
              Fill Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          New here?{" "}
          <Link to="/register" className="text-[#30cf77] font-semibold">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const register = useMutation({
    mutationFn: () => api.register({ name, email, password, phone }),
    onSuccess: (res) => {
      setAuth(res.user, res.token);
      navigate("/dashboard");
    },
  });

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-serif text-3xl font-semibold text-slate-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Save favourite packages, unlock member offers, and track every trip.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            register.mutate();
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Phone (Optional)
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          {register.isError && (
            <p className="text-xs text-rose-600">
              {(register.error as Error).message}
            </p>
          )}
          <button
            type="submit"
            disabled={register.isPending}
            className="w-full py-3 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold hover:brightness-110 transition-colors"
          >
            {register.isPending ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="text-[#30cf77] font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
