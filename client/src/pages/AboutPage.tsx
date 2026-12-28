import { Award, Globe2, HeartHandshake, Sparkles } from "lucide-react";
import { SectionHeading } from "../components/common/UI";

const team = [
  {
    name: "Ananya Kapoor",
    role: "Founder & Chief Curator",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80",
  },
  {
    name: "Rohan Mehta",
    role: "Head of Himalayan Expeditions",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80",
  },
  {
    name: "Meera Nair",
    role: "Luxury & Honeymoon Director",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#30cf77] mb-3">
            Our Story
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-slate-900 leading-tight">
            Built on the belief that travel should feel effortless and human.
          </h1>
          <p className="mt-5 text-slate-600 leading-relaxed">
            Trivago began with a simple idea: replace noisy, rushed group
            tours with thoughtfully paced journeys anchored in design-forward
            stays and genuine local insight. Today we craft domestic Indian
            escapes and international holidays for travellers who value calm
            curation over checklists.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-6 border-t border-slate-200 pt-6">
            <div>
              <p className="font-serif text-3xl font-semibold text-slate-900">12k+</p>
              <p className="text-xs text-slate-600 mt-1">Travellers hosted</p>
            </div>
            <div>
              <p className="font-serif text-3xl font-semibold text-slate-900">40+</p>
              <p className="text-xs text-slate-600 mt-1">Curated regions</p>
            </div>
            <div>
              <p className="font-serif text-3xl font-semibold text-slate-900">4.9★</p>
              <p className="text-xs text-slate-600 mt-1">Average rating</p>
            </div>
          </div>
        </div>
        <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-slate-100 shadow-lg">
          <img
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80"
            alt="Travel journey"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Sparkles, title: "Our Mission", desc: "Design restorative holidays with unmistakable warmth and clarity." },
          { icon: Globe2, title: "Our Vision", desc: "Make slow, responsible, boutique travel accessible across India and beyond." },
          { icon: HeartHandshake, title: "Local Partners", desc: "We work directly with family-run hotels, guides, and drivers." },
          { icon: Award, title: "Verified Quality", desc: "Every property and itinerary is personally vetted by our specialists." },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-200 p-6 bg-[#f6f9f7]">
            <item.icon className="w-6 h-6 text-[#30cf77] mb-4" />
            <h3 className="font-serif text-xl font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>

      <section>
        <SectionHeading
          eyebrow="The Team"
          title="People behind your itinerary"
          align="center"
        />
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {team.map((m) => (
            <div key={m.name} className="text-center">
              <div className="rounded-2xl overflow-hidden aspect-square bg-slate-100 mb-4">
                <img src={m.img} alt={m.name} className="w-full h-full object-cover" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-slate-900">{m.name}</h3>
              <p className="text-xs text-slate-600 mt-1">{m.role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
