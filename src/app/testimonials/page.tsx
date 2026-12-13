import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";
import { getFeaturedReviews } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function TestimonialsPage() {
  const reviews = await getFeaturedReviews();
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
                    <WhatsAppIcon className="h-4 w-4 text-[#0b6e3b]" />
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

          <TestimonialsCarousel reviews={reviews} />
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
                <WhatsAppIcon className="h-4 w-4 text-[#0b6e3b]" />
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
