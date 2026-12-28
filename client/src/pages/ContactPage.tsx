import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { api } from "../services/api";
import { SectionHeading } from "../components/common/UI";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const send = useMutation({
    mutationFn: () => api.createEnquiry(form),
    onSuccess: () => {
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeading
        eyebrow="Get in Touch"
        title="Let's plan your next escape"
        subtitle="Have questions about a package, custom honeymoon, or group departure? Reach out and our team responds within 24 hours."
      />

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="space-y-5">
          {[
            { icon: Phone, title: "Phone", value: "+91 98200 11223" },
            { icon: Mail, title: "Email", value: "hello@trivago.com" },
            { icon: MapPin, title: "Office", value: "100 Feet Road, Indiranagar, Bengaluru 560038" },
            { icon: Clock, title: "Business Hours", value: "Mon – Sat, 9:30 AM – 7:00 PM IST" },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 p-5 flex items-start gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-[#c5f8dc] text-[#30cf77] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {item.title}
                </p>
                <p className="text-sm font-medium text-slate-900 mt-0.5">
                  {item.value}
                </p>
              </div>
            </div>
          ))}

          <a
            href="https://wa.me/919820011223?text=Hi%20Trivago!"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3.5 rounded-full bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send.mutate();
          }}
          className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-8 space-y-5 shadow-sm"
        >
          {submitted && (
            <div className="rounded-xl bg-[#e2ffef] border border-[#47da93] px-4 py-3 text-sm text-[#14532d]">
              ✓ Thank you! Your enquiry has been received. We'll be in touch shortly.
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone
              </label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Subject
              </label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Message
            </label>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us where you'd love to go, preferred dates, and group size..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={send.isPending}
            className="px-8 py-3 rounded-full bg-gradient-to-r from-[#30cf77] to-[#28b868] text-white text-sm font-semibold hover:brightness-110 transition-colors"
          >
            {send.isPending ? "Sending..." : "Send Enquiry"}
          </button>
        </form>
      </div>
    </div>
  );
}
