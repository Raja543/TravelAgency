import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "Are flights included in the package prices?",
    a: "Package prices cover boutique stays, local transfers, breakfast (as specified), and guided activities. International or domestic flights can be added on request.",
  },
  {
    q: "Can I customize an existing itinerary?",
    a: "Yes. Reach out through our Contact page or WhatsApp button and our specialists will tailor dates, hotel categories, and activities.",
  },
  {
    q: "What is your cancellation and refund policy?",
    a: "Cancellations made 30+ days before departure receive a 90% refund. Cancellations between 15–29 days receive 50%. Within 14 days, bookings can be rescheduled once where possible.",
  },
  {
    q: "How do promo codes work?",
    a: "Enter a valid coupon such as TRIVAGO10, HONEYMOON15, or WELCOME500 on the Booking checkout page to apply instant savings.",
  },
];

export function FaqPage() {
  const [open, setOpen] = useState(0);
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="font-serif text-4xl font-semibold text-slate-900">
        Frequently Asked Questions
      </h1>
      <div className="mt-8 space-y-3">
        {faqs.map((item, idx) => (
          <div key={item.q} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <button
              onClick={() => setOpen(open === idx ? -1 : idx)}
              className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-slate-900"
            >
              {item.q}
              <ChevronDown
                className={`w-4 h-4 text-slate-600 transition-transform ${
                  open === idx ? "rotate-180" : ""
                }`}
              />
            </button>
            {open === idx && (
              <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PolicyPage({
  title,
  sections,
}: {
  title: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 space-y-8">
      <h1 className="font-serif text-4xl font-semibold text-slate-900">{title}</h1>
      {sections.map((s) => (
        <section key={s.heading} className="space-y-2">
          <h2 className="font-serif text-2xl font-semibold text-slate-900">
            {s.heading}
          </h2>
          <p className="text-slate-600 leading-relaxed text-sm">{s.body}</p>
        </section>
      ))}
    </div>
  );
}
