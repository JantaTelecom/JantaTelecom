import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  FolderKanban,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  UserCheck,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  JANTA_CONTACT,
  OTHER_DOCUMENTATION_SERVICES,
  PAN_SERVICES,
} from "@/lib/constants";
import { listServiceCatalog } from "@/lib/db";
import { DIGITAL_MODULES } from "@/lib/modules";
import type { PanServiceType } from "@/lib/types";

export const dynamic = "force-dynamic";

const FEATURED_PAN: PanServiceType[] = ["NEW_PAN", "PAN_CORRECTION"];
const MORE_PAN: PanServiceType[] = ["PAN_REPRINT", "MINOR_PAN", "COMPANY_PAN"];

const DOC_ICONS = [Sparkles, ClipboardCheck, ShieldCheck, FolderKanban];

export default function ServicesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />

      <main className="flex-1 space-y-12 pb-14">
        {/* Top Hero Banner */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#eef7f0] via-white to-[#fef8e2] border-b border-emerald-100">
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-1 text-xs font-extrabold text-[#084c27] shadow-2xs">
                  <ShieldCheck className="h-4 w-4 text-[#0b6e3b]" />
                  All Janta Telecom Services Under One Roof
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  Complete Documentation &amp;{" "}
                  <span className="text-[#0b6e3b]">Online PAN Services</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Whether you need a{" "}
                  <strong>Maharashtra Marriage Certificate</strong> with end-to-end
                  Wadala office guidance, or want to apply online for a{" "}
                  <strong>New PAN Card</strong> or{" "}
                  <strong>PAN Correction</strong> with instant Order ID and slip
                  PDF download—everything is right here.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/apply/pan?type=NEW_PAN"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    <CreditCard className="h-4 w-4" />
                    Apply New PAN Card
                  </Link>
                  <Link
                    href="/apply/pan?type=PAN_CORRECTION"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    <RefreshCw className="h-4 w-4" />
                    PAN Correction
                  </Link>
                  <a
                    href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <MessageCircle className="h-4 w-4 text-[#0b6e3b]" />
                    WhatsApp Inquiry
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
                  {[
                    { icon: Zap, label: "Instant Order ID" },
                    { icon: FileCheck2, label: "Verified Docs" },
                    { icon: UserCheck, label: "WhatsApp Alerts" },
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
                      src="/images/pan-digital-service.jpg"
                      alt="Online PAN and Citizen Documentation Portal"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          Authorized PAN Processing
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          Protean (NSDL) &amp; UTIITSL
                        </div>
                      </div>
                      <Link
                        href="/track"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        Track Order
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MARRIAGE CERTIFICATE SHOWCASE + CHARGES */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-3xl border border-emerald-200 bg-white overflow-hidden shadow-sm grid lg:grid-cols-12">
            <div className="lg:col-span-5 relative min-h-[240px]">
              <Image
                src="/images/marriage-desk.jpg"
                alt="Marriage Certificate Registration Consultation"
                fill
                className="object-cover"
              />
              <span className="absolute top-4 left-4 rounded-full bg-white/95 border border-emerald-200 px-3.5 py-1 text-xs font-extrabold text-[#084c27] shadow-2xs">
                Featured In-Office Service
              </span>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0b6e3b]">
                  <Award className="h-4 w-4" /> Maharashtra Government Registration
                </div>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-black text-[#082d1a]">
                  Marriage Certificate Registration
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Complete document verification, witness check, and Sub-Registrar
                  guidance in Wadala, Mumbai for recent and older marriages alike.
                </p>

                <div className="mt-4 grid sm:grid-cols-2 gap-2.5 text-sm text-slate-700 font-semibold">
                  {[
                    "Husband & Wife KYC Verification",
                    "4 Witness Aadhaar Verification",
                    "Nikah Nama & Wedding Card Check",
                    "Step-by-Step Registrar Support",
                  ].map((pt) => (
                    <div key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
                    "Hello Janta Telecom, I need assistance with Marriage Certificate registration."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0b6e3b] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#08522a] transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book on WhatsApp
                </a>
                <Link
                  href="/documents"
                  className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                >
                  View Document Checklist
                </Link>
              </div>
            </div>
          </div>

          {/* Marriage Certificate Charges Bar */}
          <div className="rounded-2xl overflow-hidden border border-emerald-700/25 shadow-md flex flex-col lg:flex-row">
            <div className="lg:w-[38%] bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] px-6 py-4 text-white flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 border border-white/20 shrink-0">
                <Tag className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <div className="text-lg font-extrabold">
                  Marriage Certificate Charges
                </div>
                <div className="text-xs text-emerald-100">
                  Transparent, all-inclusive fee structure
                </div>
              </div>
            </div>

            <div className="lg:w-[62%] bg-[#fbfcf7] grid grid-cols-3 divide-x divide-emerald-200/80 py-3 px-2 items-center">
              {[
                { period: "2018 onwards", price: "₹3,000" },
                { period: "2010 – 2017", price: "₹5,000" },
                { period: "Before 2010", price: "₹8,000" },
              ].map((tier) => (
                <div key={tier.period} className="px-2 text-center">
                  <div className="text-xs font-extrabold text-[#123522]">
                    {tier.period}
                  </div>
                  <div className="mt-1 inline-block rounded-full bg-[#fef08a] px-5 py-0.5 text-base sm:text-lg font-black text-[#0a2f1a] shadow-2xs">
                    {tier.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ONLINE PAN CARD SERVICES SECTION */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-[#084c27]">
                <CreditCard className="h-3.5 w-3.5" />
                PAN Card Online Module
              </span>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-black text-[#082d1a]">
                Online PAN Card Application &amp; Correction
              </h2>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                Upload Aadhaar, photo &amp; signature, pay securely online, get an
                automatic Order ID, and download your official Acknowledgement Slip PDF.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/customer"
                className="rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-[#084c27] hover:bg-emerald-50"
              >
                Customer Slip Download
              </Link>
              <Link
                href="/admin"
                className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100"
              >
                Admin Dashboard
              </Link>
            </div>
          </div>

          {/* Quick Track Bar */}
          <form
            action="/track"
            method="GET"
            className="flex flex-col sm:flex-row gap-2.5 rounded-2xl border border-emerald-200 bg-white p-2.5 shadow-xs"
          >
            <div className="flex flex-1 items-center gap-2.5 px-3">
              <Search className="h-4 w-4 text-[#0b6e3b] shrink-0" />
              <input
                type="text"
                name="orderId"
                placeholder="Already applied? Enter Order ID to track (e.g. JT-PAN-2026-000101)"
                className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none py-1.5"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#0b6e3b] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#08522a] transition cursor-pointer"
            >
              Track PAN Order
            </button>
          </form>

          {/* 2 Spotlight Cards: New PAN & PAN Correction */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-6">
            {FEATURED_PAN.map((type) => {
              const svc = PAN_SERVICES[type];
              const isCorrection = type === "PAN_CORRECTION";
              return (
                <div
                  key={type}
                  className={`rounded-2xl sm:rounded-3xl border-2 p-3 sm:p-6 md:p-7 shadow-sm flex flex-col justify-between transition hover:shadow-md min-w-0 ${
                    isCorrection
                      ? "border-amber-300 bg-gradient-to-br from-white via-[#fffdf5] to-[#fef9e7]"
                      : "border-emerald-300 bg-gradient-to-br from-white via-[#f9fcfa] to-[#eef8f1]"
                  }`}
                >
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
                      <div className="flex flex-wrap items-center gap-1 sm:gap-2">
                        <span className="rounded-full bg-[#0b6e3b] px-2 sm:px-3 py-0.5 sm:py-1 text-xs font-extrabold text-white">
                          Most Popular
                        </span>
                        <span className="rounded-full bg-white border border-emerald-200 px-2 sm:px-3 py-0.5 sm:py-1 text-xs font-bold text-[#084c27]">
                          {svc.formCode}
                        </span>
                      </div>
                      <div className="sm:text-right">
                        <div className="text-lg sm:text-2xl font-black text-[#083d20] leading-none sm:leading-tight">
                          ₹{svc.fee}
                        </div>
                        <div className="text-xs font-semibold text-slate-500 mt-0.5">
                          Govt ₹{svc.govtFee} + Service ₹{svc.serviceCharge}
                        </div>
                      </div>
                    </div>

                    <h3 className="mt-2.5 sm:mt-4 text-sm sm:text-xl font-black text-slate-900 leading-snug">
                      {svc.title}
                    </h3>
                    <p className="hidden sm:block mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {svc.description}
                    </p>

                    <ul className="hidden sm:block mt-4 space-y-2 text-sm text-slate-700 font-medium">
                      {svc.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5 sm:gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#0b6e3b] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-emerald-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
                    <span className="text-xs font-semibold text-slate-500 leading-tight">
                      {svc.processingDays}
                    </span>
                    <Link
                      href={`/apply/pan?type=${type}`}
                      className="inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-3 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:brightness-110 transition text-center"
                    >
                      Apply {svc.shortTitle}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Additional PAN Services */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-5">
            {MORE_PAN.map((type, idx) => {
              const svc = PAN_SERVICES[type];
              return (
                <div
                  key={type}
                  className={`rounded-2xl border border-emerald-200 bg-white p-3 sm:p-6 shadow-xs hover:shadow-md transition flex flex-col justify-between min-w-0 ${
                    idx === 2 ? "col-span-2 md:col-span-1" : ""
                  }`}
                >
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                      <span className="self-start rounded-lg bg-emerald-50 border border-emerald-200 px-2 sm:px-2.5 py-0.5 sm:py-1 text-xs font-bold text-[#0b6e3b]">
                        {svc.formCode}
                      </span>
                      <span className="text-lg sm:text-xl font-black text-[#084c27]">
                        ₹{svc.fee}
                      </span>
                    </div>
                    <h3 className="mt-2 sm:mt-3 text-sm sm:text-lg font-extrabold text-slate-900 leading-snug">
                      {svc.title}
                    </h3>
                    <p className="hidden sm:block mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {svc.description}
                    </p>
                    <ul className="hidden sm:block mt-4 space-y-1.5 text-sm text-slate-700">
                      {svc.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-3 sm:mt-5 pt-3 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 leading-tight">
                      {svc.processingDays}
                    </span>
                    <Link
                      href={`/apply/pan?type=${type}`}
                      className="inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-[#0b6e3b] px-3 sm:px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                    >
                      Apply Now
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ALL 14 DIGITAL SERVICE MODULES DIRECTORY (Live SQLite Prices) */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">
              All 14 Digital Service Modules
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
            {DIGITAL_MODULES.map((mod) => {
              const items = listServiceCatalog(false).filter(
                (c) => c.moduleSlug === mod.slug
              );
              const minPrice =
                items.length > 0
                  ? Math.min(...items.map((i) => i.price))
                  : mod.defaultSubServices[0]?.price || 150;
              const applyHref =
                mod.slug === "pan-card" ? "/apply/pan" : `/apply/${mod.slug}`;

              return (
                <div
                  key={mod.slug}
                  className="rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between min-w-0"
                >
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
                      <span className="self-start rounded-full bg-emerald-50 border border-emerald-200 px-2 sm:px-3 py-0.5 text-xs font-bold text-[#0b6e3b]">
                        {mod.category}
                      </span>
                      <span className="text-xs sm:text-sm font-black text-[#084c27]">
                        From ₹{minPrice}
                      </span>
                    </div>
                    <h3 className="mt-2 sm:mt-3 text-sm sm:text-lg font-extrabold text-slate-900 leading-snug">
                      {mod.title}
                    </h3>
                    <p className="mt-1 text-[13px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {mod.tagline}
                    </p>
                  </div>

                  <div className="mt-3 sm:mt-5 pt-3 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2">
                    <Link
                      href={`/services/${mod.slug}`}
                      className="w-full sm:flex-1 text-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-[#084c27] hover:bg-emerald-100"
                    >
                      Details &amp; Docs
                    </Link>
                    <Link
                      href={applyHref}
                      className="w-full sm:flex-1 text-center rounded-full bg-[#0b6e3b] px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-white hover:bg-[#08522a]"
                    >
                      Apply Online
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* OTHER DOCUMENTATION SERVICES */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">
              Other Documentation Support Services
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {OTHER_DOCUMENTATION_SERVICES.map((svc, idx) => {
              const Icon = DOC_ICONS[idx % DOC_ICONS.length];
              return (
                <div
                  key={svc.title}
                  className="rounded-2xl border border-emerald-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="bg-gradient-to-r from-[#e5f4ea] to-[#f4faf6] px-5 py-4 border-b border-emerald-100 flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0b6e3b] shadow-2xs">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm sm:text-base text-[#084c27] leading-tight">
                          {svc.title}
                        </h3>
                        <div className="text-xs font-semibold text-emerald-700">
                          {svc.subtitle}
                        </div>
                      </div>
                    </div>

                    <ul className="p-5 space-y-2 text-sm text-slate-600">
                      {svc.documents.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="px-5 pb-5">
                    <a
                      href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
                        `Hello Janta Telecom, I want details about ${svc.title}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-bold text-[#084c27] hover:bg-[#0b6e3b] hover:text-white hover:border-[#0b6e3b] transition"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Inquire on WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:px-9 sm:py-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black">
                Need Personal Guidance on Documents or Fees?
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                Visit our Wadala Station office or message Janta Telecom on WhatsApp
                for quick document verification.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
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
