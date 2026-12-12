import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  CreditCard,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ContactFormClient } from "@/components/ContactFormClient";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=45+Wadala+Station+BMC+Market+RAK+Road+Wadala+Mumbai+400031";

export default function ContactPage() {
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
                  <MapPin className="h-4 w-4 text-[#0b6e3b]" />
                  Wadala Station Documentation Desk
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  Contact &amp; Visit{" "}
                  <span className="text-[#0b6e3b]">Janta Telecom</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Visit our Ground Floor desk right outside Wadala Station, BMC
                  Market, Mumbai—or connect immediately via WhatsApp, phone, or our
                  24×7 Online PAN Portal.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                  <a
                    href={`tel:${JANTA_CONTACT.phones[0]}`}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    <Phone className="h-4 w-4" />
                    Call {JANTA_CONTACT.phones[0]}
                  </a>
                  <a
                    href={MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <ExternalLink className="h-4 w-4 text-[#0b6e3b]" />
                    Open Maps
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-emerald-200 bg-white p-3 shadow-lg">
                  <div className="relative h-60 sm:h-68 w-full overflow-hidden rounded-2xl">
                    <Image
                      src="/images/marriage-desk.jpg"
                      alt="Janta Telecom Wadala Office Consultation Desk"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          Walk-In Assistance
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          Wadala East, Mumbai - 400031
                        </div>
                      </div>
                      <Link
                        href="/apply/pan"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        PAN Portal
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 CONTACT CARDS */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b6e3b]">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="font-extrabold text-sm text-[#082d1a]">Our Office</div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {JANTA_CONTACT.address}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b6e3b]">
                <Phone className="h-5 w-5" />
              </div>
              <div className="font-extrabold text-sm text-[#082d1a]">
                Phone &amp; WhatsApp
              </div>
              <div className="font-mono text-sm font-bold text-[#084c27] space-y-1">
                <a href={`tel:${JANTA_CONTACT.phones[0]}`} className="block hover:underline">
                  {JANTA_CONTACT.phones[0]}
                </a>
                <a href={`tel:${JANTA_CONTACT.phones[1]}`} className="block hover:underline">
                  {JANTA_CONTACT.phones[1]}
                </a>
                <a href={`tel:${JANTA_CONTACT.supportPhone}`} className="block text-[#0b6e3b] hover:underline">
                  {JANTA_CONTACT.supportPhone} (Support)
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b6e3b]">
                <Mail className="h-5 w-5" />
              </div>
              <div className="font-extrabold text-sm text-[#082d1a]">
                Email Support
              </div>
              <a
                href={`mailto:${JANTA_CONTACT.email}`}
                className="text-sm font-semibold text-[#0b6e3b] hover:underline break-all block"
              >
                {JANTA_CONTACT.email}
              </a>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-[#0b6e3b]">
                <Clock className="h-5 w-5" />
              </div>
              <div className="font-extrabold text-sm text-[#082d1a]">
                Office Timings
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Mon – Sat: 10:00 AM – 8:30 PM
                <br />
                <span className="font-semibold text-[#0b6e3b]">
                  Online PAN Portal: 24×7
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* INQUIRY FORM + INSTANT SUPPORT PANEL */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-[#084c27]">
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  Quick Inquiry
                </span>
                <h2 className="mt-2 text-xl sm:text-2xl font-black text-[#0c2d1b]">
                  Send a Message Directly to Our Desk
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Fill in your details below and open a pre-filled WhatsApp message
                  straight to Janta Telecom.
                </p>
              </div>

              <ContactFormClient />
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#074d28] via-[#0c6c39] to-[#08512a] p-7 sm:p-8 text-white shadow-md flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-xs font-bold text-amber-200">
                  <ShieldCheck className="h-4 w-4" />
                  Authorized Documentation Centre
                </div>
                <h2 className="text-2xl font-black leading-tight">
                  Need Immediate Document Guidance?
                </h2>
                <p className="text-sm text-emerald-100 leading-relaxed">
                  Reach us directly on WhatsApp for Marriage Certificate document
                  pre-checks, fee tiers, or PAN Card order assistance.
                </p>
              </div>

              <div className="space-y-3">
                <a
                  href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-[#084c27] hover:bg-emerald-50 transition"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#0b6e3b]" />
                  Chat on WhatsApp Now
                </a>
                <a
                  href={`tel:${JANTA_CONTACT.supportPhone}`}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
                >
                  <Phone className="h-4 w-4" />
                  Support: {JANTA_CONTACT.supportPhone}
                </a>
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
                >
                  <MapPin className="h-4 w-4" />
                  Get Directions (Wadala Station)
                </a>
                <Link
                  href="/apply/pan"
                  className="flex items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-black text-[#083d20] hover:bg-amber-300 transition"
                >
                  <CreditCard className="h-4 w-4" />
                  Open Online PAN Portal
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
