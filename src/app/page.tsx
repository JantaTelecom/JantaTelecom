import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Crown,
  FileCheck2,
  FileText,
  FolderKanban,
  Headphones,
  HelpCircle,
  MessageCircle,
  Phone,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JANTA_CONTACT } from "@/lib/constants";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />

      <main className="flex-1">
        {/* FIRST VIEWPORT FOLD — Navbar + Hero + Charges Bar fill 100vh cleanly */}
        <div className="lg:min-h-[calc(100vh-61px)] flex flex-col bg-[#f5faf6]">
        {/* HERO SECTION — Seamless full-height couple framing + zero vertical seam */}
        <section className="relative flex-1 flex items-center overflow-hidden bg-white border-b border-emerald-100">
          {/* Exact aspect-[1024/524] wrapper anchored right so maskImage always starts at the image's true left edge */}
          <div className="absolute inset-0 pointer-events-none flex justify-end">
            <div
              className="relative w-full h-full lg:w-auto lg:h-full lg:aspect-[1024/524] shrink-0"
              style={{
                maskImage: "linear-gradient(to right, transparent 0%, black 28%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 28%)",
              }}
            >
              <Image
                src="/images/hero-couple-cert.jpg"
                alt="Happy Indian couple holding Marriage Certificate"
                fill
                priority
                className="object-cover object-right lg:object-fill"
              />
              {/* Soft mobile readability wash */}
              <div className="lg:hidden absolute inset-0 bg-gradient-to-r from-white via-white/85 to-transparent" />
            </div>
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10 min-h-[420px] lg:min-h-[455px] flex items-center">
            <div className="grid w-full gap-6 lg:grid-cols-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center rounded-full border border-emerald-200 bg-white/95 px-4 py-1 text-xs font-bold text-[#143d26] shadow-2xs">
                  Official Documentation Services
                </div>

                <div>
                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-[#082d1a] leading-[1.04]">
                    Marriage
                    <br />
                    Certificate
                  </h1>
                  <p className="mt-2 text-lg sm:text-xl font-bold italic text-[#0b6e3b]">
                    Make Your Relationship Official
                  </p>
                </div>

                <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-sm font-medium">
                  Get your Marriage Certificate easily with Janta Telecom. We help
                  you with complete guidance and smooth processing.
                </p>

                {/* Primary Reference CTAs */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
                      "Hello Janta Telecom, I need assistance with Marriage Certificate / Documentation Services."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </a>
                  <a
                    href={`tel:${JANTA_CONTACT.phones[0]}`}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white/95 px-6 py-2 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    <Phone className="h-4 w-4" />
                    Call Now
                  </a>
                </div>

                {/* 4 Trust Icons Row */}
                <div className="grid grid-cols-4 gap-2 pt-2 max-w-md text-center">
                  {[
                    { icon: ShieldCheck, line1: "Fast & Reliable", line2: "Service" },
                    { icon: Users, line1: "Experienced", line2: "Team" },
                    { icon: ClipboardCheck, line1: "Complete", line2: "Guidance" },
                    { icon: Star, line1: "Trusted by", line2: "Thousands" },
                  ].map((t) => (
                    <div key={t.line1} className="flex flex-col items-center">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-white/95 text-[#0b6e3b] shadow-2xs">
                        <t.icon className="h-4 w-4" />
                      </div>
                      <div className="mt-1.5 text-[10px] font-bold text-[#153623] leading-tight">
                        {t.line1}
                        <br />
                        {t.line2}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column — Clean spacer over couple background */}
              <div className="hidden lg:block lg:col-span-7 h-[410px] pointer-events-none select-none" />
            </div>
          </div>
        </section>

        {/* MARRIAGE CERTIFICATE CHARGES BAR — Exact Split Dark-Green Left + White/Yellow-Pill Right */}
        <section className="mx-auto w-full max-w-7xl px-4 -mt-3 pb-6 sm:px-6 lg:px-8 relative z-20">
          <div className="rounded-2xl overflow-hidden border border-emerald-700/25 shadow-md flex flex-col lg:flex-row">
            <div className="lg:w-[38%] bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] px-6 py-4 text-white flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 border border-white/20 shrink-0">
                <Tag className="h-4 w-4 text-amber-300" />
              </div>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight">
                Marriage Certificate Charges
              </span>
            </div>

            <div className="lg:w-[62%] bg-[#fbfcf7] grid grid-cols-3 divide-x divide-emerald-200/80 py-2.5 px-2 items-center">
              {[
                { period: "2018 onwards", price: "₹3,000" },
                { period: "2010 – 2017", price: "₹5,000" },
                { period: "Before 2010", price: "₹8,000" },
              ].map((tier) => (
                <div key={tier.period} className="px-2 text-center">
                  <div className="text-[11px] sm:text-xs font-extrabold text-[#123522]">
                    {tier.period}
                  </div>
                  <div className="mt-1 inline-block rounded-full bg-[#fef08a] px-4 sm:px-6 py-0.5 text-sm sm:text-lg font-black text-[#0a2f1a] shadow-2xs">
                    {tier.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        </div>

        {/* 3-COLUMN INFO GRID: Required Documents | Our Process | Serving Mumbai with Trust */}
        <section
          id="documents"
          className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
        >
          <div id="process" className="grid gap-5 lg:grid-cols-12 items-stretch">
            {/* Required Documents */}
            <div className="lg:col-span-4 rounded-2xl border border-emerald-200/80 bg-white shadow-xs overflow-hidden flex flex-col">
              <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#e2f2e6] to-[#eef8f0] px-5 py-3 border-b border-emerald-100">
                <FileText className="h-5 w-5 text-[#0b6e3b]" />
                <h2 className="text-base font-black text-[#0d2e1c]">
                  Required Documents
                </h2>
              </div>
              <div className="p-5 space-y-4 text-xs sm:text-sm flex-1">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0b6e3b]">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-[#0d2e1c]">
                      Husband &amp; Wife
                    </div>
                    <ul className="mt-1 space-y-1 text-slate-700 text-xs sm:text-sm">
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[#0b6e3b] shrink-0" />
                        Aadhaar Card
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[#0b6e3b] shrink-0" />
                        PAN Card
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[#0b6e3b] shrink-0" />
                        School Leaving Certificate
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-emerald-100 pt-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0b6e3b]">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-[#0d2e1c]">4 Witnesses</div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm text-slate-700">
                      <Check className="h-3.5 w-3.5 text-[#0b6e3b] shrink-0" />
                      Aadhaar Card copy of all 4 witnesses
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-emerald-100 pt-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#0b6e3b]">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-[#0d2e1c]">
                      Additional Documents
                    </div>
                    <ul className="mt-1 space-y-1 text-slate-700 text-xs sm:text-sm">
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[#0b6e3b] shrink-0" />
                        Nikah Nama
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-[#0b6e3b] shrink-0" />
                        Wedding Card
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Process */}
            <div className="lg:col-span-4 rounded-2xl border border-emerald-200/80 bg-white shadow-xs overflow-hidden flex flex-col">
              <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#e2f2e6] to-[#eef8f0] px-5 py-3 border-b border-emerald-100">
                <Settings className="h-5 w-5 text-[#0b6e3b]" />
                <h2 className="text-base font-black text-[#0d2e1c]">Our Process</h2>
              </div>
              <div className="p-5 space-y-4 text-xs sm:text-sm flex-1 flex flex-col justify-between">
                {[
                  "Share your documents at our office (we will check & verify).",
                  "We will guide you about the process and next steps.",
                  "Documents will be submitted for registration.",
                  "After completion, you will get your Marriage Certificate.",
                ].map((text, idx) => (
                  <div key={text} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b6e3b] text-xs font-black text-white">
                      {idx + 1}
                    </span>
                    <p className="text-slate-700 font-medium leading-snug pt-0.5">
                      {text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Serving Mumbai with Trust — Gateway of India */}
            <div className="lg:col-span-4 relative rounded-2xl border border-emerald-200/80 bg-white shadow-xs overflow-hidden min-h-[260px]">
              <Image
                src="/images/gateway-mumbai.jpg"
                alt="Gateway of India - Serving Mumbai with Trust"
                fill
                className="object-cover object-bottom"
              />
              <div className="absolute inset-x-0 top-4 text-center px-4">
                <div className="inline-block rounded-2xl bg-white/75 backdrop-blur-xs px-4 py-1.5">
                  <div className="text-sm font-bold text-[#143d26]">Serving</div>
                  <div className="text-xl sm:text-2xl font-black italic text-[#0b4d29] leading-none">
                    Mumbai
                  </div>
                  <div className="text-xs font-bold text-[#0b6e3b] mt-0.5">
                    with Trust
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* OUR OTHER DOCUMENTATION SERVICES — Exact 4 Cards */}
        <section id="services" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-lg sm:text-xl font-black text-[#0c2d1b] text-center">
              Our Other Documentation Services
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Marriage\nCertificate",
                icon: Sparkles,
                href: "#documents",
              },
              {
                title: "Marriage\nRegistration Support",
                icon: ClipboardCheck,
                href: "#process",
              },
              {
                title: "Document\nVerification",
                icon: ShieldCheck,
                href: "#faq",
              },
              {
                title: "Other\nDocumentation Services",
                icon: FolderKanban,
                href: "/services",
              },
            ].map((item) => (
              <a
                key={item.title}
                href={item.href}
                className="group rounded-2xl border border-emerald-200/70 bg-gradient-to-b from-[#e4f3e8] to-[#f4faf5] p-5 text-center shadow-2xs hover:shadow-md hover:border-[#0b6e3b] transition"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#0b6e3b] shadow-2xs group-hover:scale-105 transition-transform">
                  <item.icon className="h-6 w-6" />
                </div>
                <div className="mt-3 text-xs sm:text-sm font-extrabold text-[#0d2e1c] whitespace-pre-line leading-snug">
                  {item.title}
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* WHY CHOOSE JANTA TELECOM BANNER — Exact Dark Green + Gold Ribbon Badge */}
        <section id="about" className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-5 sm:px-7 sm:py-5 text-white shadow-md">
            <div className="grid gap-5 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[#083d20] shadow-xs">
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
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col items-center justify-center px-2"
                  >
                    <item.icon className="h-6 w-6 text-amber-300" />
                    <div className="mt-1.5 text-xs font-bold whitespace-pre-line leading-tight">
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* EDITORIAL SHOWCASE — Images & Texts between Why Choose & Testimonials */}
        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-lg sm:text-xl font-black text-[#0c2d1b] text-center">
              Trusted Guidance at Every Step
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                image: "/images/marriage-desk.jpg",
                alt: "Couple consulting with Janta Telecom documentation advisor",
                badge: "In-Office Guidance",
                title: "Dedicated Marriage Registration Desk",
                description:
                  "Visit our Wadala Station office for step-by-step form preparation, witness verification, and Sub-Registrar appointment scheduling for all marriage years.",
                href: "/process",
                cta: "Explore Process",
              },
              {
                image: "/images/doc-verification.jpg",
                alt: "Organized legal folders and verified documentation",
                badge: "Zero-Error Check",
                title: "Complete Document Pre-Verification",
                description:
                  "We carefully verify your Aadhaar Card, PAN Card, School Leaving Certificate, Nikah Nama, Wedding Card, and 4 witness IDs before submission.",
                href: "/documents",
                cta: "View Checklist",
              },
              {
                image: "/images/pan-digital-service.jpg",
                alt: "Online PAN Card application and digital citizen portal",
                badge: "Online Portal",
                title: "Online PAN & Citizen Documentation",
                description:
                  "Apply online for New PAN Card or PAN Correction with instant Order ID, live tracking, WhatsApp slip alerts, and PDF download from your account.",
                href: "/apply/pan",
                cta: "Open PAN Portal",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="group rounded-2xl border border-emerald-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md transition flex flex-col"
              >
                <div className="relative h-48 w-full overflow-hidden bg-emerald-50">
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 border border-emerald-200 px-3 py-1 text-[11px] font-extrabold text-[#084c27] shadow-2xs">
                    {card.badge}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0c2d1b]">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <div className="pt-1">
                    <Link
                      href={card.href}
                      className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs font-bold text-[#084c27] hover:bg-[#0b6e3b] hover:text-white hover:border-[#0b6e3b] transition"
                    >
                      {card.cta}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* WHAT OUR CLIENTS SAY — Exact 3 Cards */}
        <section id="testimonials" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-lg sm:text-xl font-black text-[#0c2d1b]">
              What Our Clients Say
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                name: "Amit S.",
                initials: "AS",
                quote:
                  '"Smooth and hassle-free process. Got our marriage certificate on time. Highly recommended!"',
              },
              {
                name: "Priya M.",
                initials: "PM",
                quote:
                  '"Very helpful and professional team. They guided us at every step."',
              },
              {
                name: "Rahul K.",
                initials: "RK",
                quote:
                  '"Reliable service and clear process. A great experience with Janta Telecom."',
              },
            ].map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-xs font-black text-[#084c27] border border-emerald-200">
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-slate-900">
                      {t.name}
                    </div>
                    <div className="flex text-amber-400 mt-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-2xl font-serif font-black text-[#0b6e3b] leading-none">
                    &ldquo;
                  </span>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {t.quote.replace(/^"|"$/g, "")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS? — 4 Arrow-Connected Cards + Signing Photo */}
        <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-lg sm:text-xl font-black text-[#0c2d1b]">
              How It Works?
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-5 lg:grid-cols-12 items-center">
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
              {[
                { icon: FileText, label: "Submit\nDocuments" },
                { icon: Search, label: "Verification\n& Guidance" },
                { icon: ClipboardCheck, label: "Registration\nSubmission" },
                { icon: Award, label: "Receive\nMarriage Certificate" },
              ].map((step) => (
                <div key={step.label} className="relative flex items-center">
                  <div className="w-full rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-[#e9f6ec] to-white p-4 text-center shadow-2xs">
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white border border-emerald-200 text-[#0b6e3b]">
                      <step.icon className="h-5 w-5" />
                    </div>
                    <div className="mt-2.5 text-xs font-extrabold text-[#0d2e1c] whitespace-pre-line leading-snug">
                      {step.label}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl overflow-hidden border border-emerald-200 shadow-xs bg-white">
                <Image
                  src="/images/signing-hands.jpg"
                  alt="Signing Marriage Registration Certificate"
                  width={900}
                  height={500}
                  className="w-full h-44 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* WHO CAN APPLY? & KEY BENEFITS — 3-Column Strip */}
        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-3 relative rounded-2xl overflow-hidden border border-emerald-200 bg-white shadow-xs min-h-[190px]">
              <Image
                src="/images/couple-hands.jpg"
                alt="Married couple holding hands"
                fill
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-emerald-200/80 bg-white p-6 shadow-xs flex flex-col justify-center">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-[#0b6e3b]">
                  <Users className="h-4 w-4" />
                </div>
                <h2 className="text-lg font-black text-[#0c2d1b]">
                  Who Can Apply?
                </h2>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm font-semibold text-slate-700">
                {[
                  "Married Couple (Husband & Wife)",
                  "Both Indian Citizens",
                  "Valid Proof of Marriage",
                  "As per Government Rules (Maharashtra)",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-[#eff7f1] to-[#fef9e7] p-6 shadow-xs flex flex-col justify-center">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0b6e3b] border border-emerald-200">
                  <FileCheck2 className="h-4 w-4" />
                </div>
                <h2 className="text-lg font-black text-[#0c2d1b]">Key Benefits</h2>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm font-semibold text-slate-700">
                {[
                  "Hassle-Free Process",
                  "Transparent Charges",
                  "Step-by-Step Guidance",
                  "Time-Saving Service",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-[#0b6e3b] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS + MUMBAI WATERFRONT */}
        <section id="faq" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2.5">
                <HelpCircle className="h-6 w-6 text-[#0b6e3b]" />
                <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b]">
                  Frequently Asked Questions
                </h2>
              </div>
              <FaqAccordion />
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-emerald-200 bg-white shadow-xs">
                <Image
                  src="/images/mumbai-waterfront.jpg"
                  alt="Mumbai Skyline Waterfront"
                  width={1000}
                  height={560}
                  className="w-full h-56 sm:h-64 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM EMERALD CTA PILL BANNER */}
        <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:px-8 sm:py-6 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-300">
                <FileCheck2 className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-lg sm:text-2xl font-black">
                  Get Your Marriage Certificate Today!
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
                  Contact Janta Telecom for complete support and quick processing.
                </p>
              </div>
            </div>

            <a
              href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-[#084c27] shadow-sm hover:bg-emerald-50 transition shrink-0"
            >
              <MessageCircle className="h-4 w-4 text-[#0b6e3b]" />
              Call / WhatsApp Now
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
