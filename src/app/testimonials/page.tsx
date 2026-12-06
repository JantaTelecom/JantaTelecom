import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JANTA_CONTACT } from "@/lib/constants";

const REVIEWS = [
  {
    name: "Amit S.",
    area: "Wadala East, Mumbai",
    service: "Marriage Certificate",
    initials: "AS",
    quote:
      "Smooth and hassle-free process. Got our marriage certificate on time. Highly recommended!",
  },
  {
    name: "Priya M.",
    area: "Matunga, Mumbai",
    service: "Marriage Registration",
    initials: "PM",
    quote:
      "Very helpful and professional team. They guided us at every step and verified all 4 witness documents beforehand.",
  },
  {
    name: "Rahul K.",
    area: "Dadar, Mumbai",
    service: "PAN Card & Documentation",
    initials: "RK",
    quote:
      "Reliable service and clear process. A great experience with Janta Telecom from document upload to slip download.",
  },
  {
    name: "Sneha D.",
    area: "Sion, Mumbai",
    service: "PAN Correction Online",
    initials: "SD",
    quote:
      "Uploaded my Aadhaar and signature online, got an Order ID right away, and received a WhatsApp alert as soon as the slip PDF was ready.",
  },
  {
    name: "Imran K.",
    area: "Chembur, Mumbai",
    service: "New PAN Card",
    initials: "IK",
    quote:
      "Very transparent pricing and quick verification. Downloaded my acknowledgement PDF directly from my customer account.",
  },
  {
    name: "Kavita R.",
    area: "Kurla, Mumbai",
    service: "Marriage Certificate (2010–2017)",
    initials: "KR",
    quote:
      "Everything at the Wadala office was organized clearly. Saved us multiple trips to the registrar office.",
  },
];

export default function TestimonialsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />

      <main className="flex-1 space-y-12 pb-14">
        {/* Top Hero Showcase */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#eef7f0] via-white to-[#fef8e2] border-b border-emerald-100">
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-1 text-xs font-extrabold text-[#084c27] shadow-2xs">
                  <Sparkles className="h-4 w-4 text-[#0b6e3b]" />
                  Trusted by Thousands Across Mumbai
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  What Our Clients Say{" "}
                  <span className="text-[#0b6e3b]">About Janta Telecom</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Real experiences from Mumbai couples who completed their{" "}
                  <strong>Marriage Certificate registration</strong> and citizens who
                  applied online for <strong>New PAN</strong> and{" "}
                  <strong>PAN Correction</strong>.
                </p>

                {/* Rating Summary Pill Strip */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="inline-flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-white px-4 py-2.5 shadow-2xs">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-sm font-black text-slate-900">4.9 / 5</span>
                    <span className="text-xs font-semibold text-slate-500">
                      Client Satisfaction
                    </span>
                  </div>

                  <Link
                    href="/apply/pan"
                    className="inline-flex items-center rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    Apply PAN Online
                  </Link>
                  <a
                    href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <MessageCircle className="h-4 w-4 text-[#0b6e3b]" />
                    WhatsApp Us
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1 max-w-lg">
                  {[
                    { icon: Users, label: "Thousands Served" },
                    { icon: ShieldCheck, label: "Verified Process" },
                    { icon: Award, label: "Wadala Trusted" },
                  ].map((b) => (
                    <div
                      key={b.label}
                      className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-white/90 px-3 py-2 text-xs font-bold text-[#084c27]"
                    >
                      <b.icon className="h-4 w-4 text-[#0b6e3b] shrink-0" />
                      <span>{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-emerald-200 bg-white p-3 shadow-lg">
                  <div className="relative h-60 sm:h-72 w-full overflow-hidden rounded-2xl">
                    <Image
                      src="/images/couple-hands.jpg"
                      alt="Happy married couple served by Janta Telecom"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          100% Guided Documentation
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          Marriage &amp; PAN Specialists
                        </div>
                      </div>
                      <Link
                        href="/services"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        Our Services
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED CLIENT SPOTLIGHT */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-emerald-200 bg-white overflow-hidden shadow-sm grid lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[240px]">
              <Image
                src="/images/marriage-desk.jpg"
                alt="Couple consultation at Janta Telecom Mumbai"
                fill
                className="object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-white/95 border border-emerald-200 px-3.5 py-1 text-xs font-extrabold text-[#084c27] shadow-2xs">
                Featured Client Story
              </span>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5 bg-gradient-to-br from-white to-[#f8fcfa]">
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-[#084c27]">
                    Marriage Certificate + PAN Correction
                  </span>
                </div>

                <blockquote className="font-serif text-xl sm:text-2xl font-bold text-[#082d1a] leading-snug">
                  &ldquo;Janta Telecom checked all our documents in one visit at
                  Wadala and also helped update my wife&apos;s surname on her PAN card
                  online—everything arrived right on schedule.&rdquo;
                </blockquote>

                <div className="flex items-center gap-3 pt-1">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0b6e3b] text-xs font-black text-white">
                    RS
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">
                      Rohan &amp; Meera S.
                    </div>
                    <div className="text-xs text-slate-500">
                      Wadala, Mumbai • Verified Clients
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-emerald-100 text-xs font-semibold text-[#084c27]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0b6e3b]" /> Zero-Rejection
                  Pre-Check
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0b6e3b]" /> Transparent
                  Charges
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0b6e3b]" /> WhatsApp Slip
                  Updates
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CLIENT REVIEWS GRID */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">
              Verified Client Feedback
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {REVIEWS.map((r) => (
              <div
                key={r.name}
                className="rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-sm font-black text-[#084c27] border border-emerald-200 shrink-0">
                        {r.initials}
                      </div>
                      <div>
                        <div className="font-extrabold text-base text-slate-900">
                          {r.name}
                        </div>
                        <div className="text-xs font-semibold text-slate-500">
                          {r.area}
                        </div>
                      </div>
                    </div>
                    <div className="flex text-amber-400 shrink-0">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="text-3xl font-serif font-black text-[#0b6e3b] leading-none">
                      &ldquo;
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {r.quote}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-emerald-100 flex items-center justify-between text-xs">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-bold text-[#084c27]">
                    {r.service}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:px-9 sm:py-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black">
                Experience Smooth Documentation Support Yourself
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                Apply online for PAN Card or connect on WhatsApp for Marriage
                Certificate assistance.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/apply/pan"
                className="inline-flex items-center rounded-full bg-amber-400 px-6 py-3 text-sm font-black text-[#083d20] hover:bg-amber-300 transition"
              >
                Apply PAN Online
              </Link>
              <a
                href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-[#084c27] hover:bg-emerald-50 transition"
              >
                <MessageCircle className="h-4 w-4 text-[#0b6e3b]" />
                Chat on WhatsApp
              </a>
              <a
                href={`tel:${JANTA_CONTACT.phones[0]}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
              >
                <Phone className="h-4 w-4" />
                {JANTA_CONTACT.phones[0]}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
