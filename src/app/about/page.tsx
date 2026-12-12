import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  Crown,
  FileCheck2,
  Headphones,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />

      <main className="flex-1 space-y-12 pb-14">
        {/* Top Hero Showcase */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#eef7f0] via-white to-[#fef8e2] border-b border-emerald-100">
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-1 text-xs font-extrabold text-[#084c27] shadow-2xs">
                  <Sparkles className="h-4 w-4 text-[#0b6e3b]" />
                  About {JANTA_CONTACT.brandName}
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  Serving Mumbai with{" "}
                  <span className="text-[#0b6e3b]">Trust &amp; Care</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Located right at Wadala Station, BMC Market, Mumbai,{" "}
                  <strong>{JANTA_CONTACT.brandName}</strong> is your trusted
                  documentation partner—helping couples obtain official
                  Maharashtra Marriage Certificates and helping citizens apply online
                  for New PAN Cards and PAN Corrections with complete transparency.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/apply/pan"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    Apply PAN Online
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    Explore Services
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <MapPin className="h-4 w-4 text-[#0b6e3b]" />
                    Wadala Office
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-emerald-200 bg-white p-3 shadow-lg">
                  <div className="relative h-64 sm:h-76 w-full overflow-hidden rounded-2xl">
                    <Image
                      src="/images/gateway-mumbai.jpg"
                      alt="Gateway of India - Serving Mumbai with Trust"
                      fill
                      priority
                      className="object-cover object-bottom"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          Wadala East, Mumbai - 400031
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          Serving Mumbai with Trust
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        Chat Now
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 TRUST PILLARS */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {[
              {
                icon: ShieldCheck,
                title: "Authorized PAN Filing",
                desc: "Processed through authorized Protean (NSDL) & UTIITSL service portals.",
              },
              {
                icon: MapPin,
                title: "Walk-In Mumbai Office",
                desc: "Convenient Ground Floor desk right outside Wadala Station, BMC Market.",
              },
              {
                icon: FileCheck2,
                title: "Digital Slip & Tracking",
                desc: "Automatic Order ID, live tracking, WhatsApp alert & Customer PDF slip.",
              },
              {
                icon: Award,
                title: "Transparent Pricing",
                desc: "Clear upfront fees for Marriage Certificates and PAN applications.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5 shadow-xs space-y-2 sm:space-y-2.5 min-w-0"
              >
                <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-emerald-50 border border-emerald-200 text-[#0b6e3b]">
                  <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <h2 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                  {item.title}
                </h2>
                <p className="text-[13px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* WHY CHOOSE JANTA TELECOM BANNER */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-5 sm:px-8 text-white shadow-md">
            <div className="grid gap-5 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[#083d20]">
                  <Award className="h-7 w-7" />
                </div>
                <div className="text-lg sm:text-xl font-extrabold leading-tight">
                  Why Choose
                  <br />
                  Janta Telecom?
                </div>
              </div>
              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-5 gap-3 sm:divide-x sm:divide-white/20 text-center">
                {[
                  { icon: Zap, label: "Quick\nProcessing" },
                  { icon: ShieldCheck, label: "Verified\nProcess" },
                  { icon: Headphones, label: "Expert\nAssistance" },
                  { icon: UserCheck, label: "End-to-End\nSupport" },
                  { icon: Crown, label: "Trusted\nService" },
                ].map((item, idx) => (
                  <div
                    key={item.label}
                    className={`flex flex-col items-center justify-center rounded-xl bg-white/10 px-3 py-3 sm:rounded-none sm:bg-transparent sm:px-2 sm:py-0 ${
                      idx === 4 ? "col-span-2 sm:col-span-1" : ""
                    }`}
                  >
                    <item.icon className="h-6 w-6 text-amber-300" />
                    <div className="mt-1.5 text-sm sm:text-xs font-bold whitespace-pre-line leading-tight">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* WHO CAN APPLY, KEY BENEFITS & OFFICE PHOTO */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">
              Eligibility &amp; Citizen Benefits
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="relative rounded-2xl overflow-hidden border border-emerald-200 bg-white shadow-xs flex-1 min-h-[190px]">
                <Image
                  src="/images/couple-hands.jpg"
                  alt="Married couple holding hands"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-emerald-200 bg-white shadow-xs h-44">
                <Image
                  src="/images/marriage-desk.jpg"
                  alt="Janta Telecom Documentation Consultation"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-4 rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-[#0b6e3b]">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-black text-[#0c2d1b]">
                    Who Can Apply?
                  </h3>
                </div>
                <ul className="space-y-3 text-sm font-semibold text-slate-700">
                  {[
                    "Married Couple (Husband & Wife) for Marriage Certificate",
                    "Both Indian Citizens with valid Aadhaar & age proofs",
                    "New PAN applicants & existing PAN holders needing corrections",
                    "Minors, Firms, Companies & Trusts requiring entity PAN",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-5">
                <Link
                  href="/process#documents"
                  className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2 text-sm font-bold text-[#084c27] hover:bg-emerald-100"
                >
                  Check Required Documents
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-3xl border border-emerald-200 bg-gradient-to-br from-[#eff7f1] to-[#fef9e7] p-6 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-emerald-200 text-[#0b6e3b]">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-black text-[#0c2d1b]">
                    Key Benefits
                  </h3>
                </div>
                <ul className="space-y-3 text-sm font-semibold text-slate-700">
                  {[
                    "Hassle-Free Process with zero guesswork",
                    "Transparent Charges upfront with receipt",
                    "Step-by-Step Guidance by experienced staff",
                    "Time-Saving online uploads & WhatsApp updates",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-5">
                <Link
                  href="/testimonials"
                  className="inline-flex items-center rounded-full bg-[#0b6e3b] px-5 py-2 text-sm font-bold text-white hover:bg-[#08522a]"
                >
                  Read Client Reviews
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:px-9 sm:py-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black">
                Visit Our Wadala Office or Message Us Anytime
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                {JANTA_CONTACT.address}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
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
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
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
