import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  FileText,
  Lock,
  PenTool,
  Phone,
  Search,
  Settings,
  ShieldCheck,
  UploadCloud,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";

export default function ProcessPage() {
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
                  <Settings className="h-4 w-4 text-[#0b6e3b]" />
                  Step-by-Step Transparent Process
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  Simple, Guided Process from{" "}
                  <span className="text-[#0b6e3b]">Documents to Delivery</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  See exactly how your{" "}
                  <strong>Marriage Certificate registration</strong> at our Wadala
                  office and your <strong>Online PAN Card application</strong> move
                  from verification to official certificate or slip PDF download.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/apply/pan"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    <CreditCard className="h-4 w-4" />
                    Start PAN Application
                  </Link>
                  <Link
                    href="/documents"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    Document Checklist
                  </Link>
                  <a
                    href="#documents"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <FileCheck2 className="h-4 w-4 text-[#0b6e3b]" />
                    Required Documents
                  </a>
                  <Link
                    href="/track"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-50 transition"
                  >
                    <Search className="h-4 w-4 text-[#0b6e3b]" />
                    Track Order
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
                  {[
                    { icon: ShieldCheck, label: "Pre-Verified Forms" },
                    { icon: Zap, label: "Fast Turnaround" },
                    { icon: UserCheck, label: "Dedicated Support" },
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
                      src="/images/signing-hands.jpg"
                      alt="Signing Marriage Registration Certificate"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          Zero-Hassle Guidance
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          4 Clear Steps to Completion
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        WhatsApp Us
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MARRIAGE CERTIFICATE 4-STEP PROCESS */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">
              Marriage Certificate — 4-Step Process
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-4">
              {[
                {
                  step: "01",
                  title: "Share Documents for Verification",
                  desc: "Share your Aadhaar, PAN, School Leaving Certificate, Nikah Nama, Wedding Card & 4 witness IDs at our Wadala office or on WhatsApp.",
                  tag: "Day 1 • Pre-Check",
                },
                {
                  step: "02",
                  title: "Guided Form & Slot Preparation",
                  desc: "Our team verifies spelling & proofs, prepares your Maharashtra registration file, and confirms your Sub-Registrar appointment.",
                  tag: "Step 2 • Guidance",
                },
                {
                  step: "03",
                  title: "Official Registration Submission",
                  desc: "Husband, wife, and witnesses complete biometric & signature verification smoothly with our end-to-end support.",
                  tag: "Step 3 • Filing",
                },
                {
                  step: "04",
                  title: "Receive Marriage Certificate",
                  desc: "Collect your official Government of Maharashtra Marriage Certificate ready for passport, visa, banking, and legal use.",
                  tag: "Step 4 • Completed",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between min-w-0"
                >
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
                      <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#128749] to-[#08522a] text-xs sm:text-sm font-black text-white shadow-2xs shrink-0">
                        {item.step}
                      </span>
                      <span className="self-start sm:self-auto rounded-full bg-emerald-50 border border-emerald-200 px-2 sm:px-3 py-0.5 sm:py-1 text-xs font-bold text-[#084c27]">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="mt-2.5 sm:mt-4 text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="rounded-3xl overflow-hidden border border-emerald-200 bg-white shadow-xs flex-1 min-h-[240px] relative">
                <Image
                  src="/images/gateway-mumbai.jpg"
                  alt="Serving Mumbai with Trust"
                  fill
                  className="object-cover object-bottom"
                />
                <div className="absolute top-4 inset-x-0 text-center">
                  <span className="inline-block rounded-2xl bg-white/90 backdrop-blur-xs px-5 py-1.5 font-black text-[#083d20] text-sm shadow-2xs">
                    Serving Mumbai with Trust
                  </span>
                </div>
              </div>
              <div className="rounded-3xl overflow-hidden border border-emerald-200 bg-white shadow-xs relative h-44">
                <Image
                  src="/images/couple-hands.jpg"
                  alt="Married Couple Holding Hands"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ONLINE PAN CARD PROCESS + LIVE STATUS PIPELINE */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-emerald-100 pb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-[#084c27]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Online PAN Card Process
                </span>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-black text-[#082d1a]">
                  From Online Form to Official Slip PDF
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Works seamlessly for both <strong>New PAN (Form 49A)</strong> and{" "}
                  <strong>PAN Correction (CSF Form)</strong>.
                </p>
              </div>
              <Link
                href="/apply/pan"
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-sm hover:brightness-110 shrink-0"
              >
                Start PAN Application
              </Link>
            </div>

            {/* Customer 4 Steps */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {[
                {
                  icon: FileText,
                  step: "Step 1",
                  title: "Select Service & Fill Details",
                  desc: "Choose New PAN or PAN Correction, select correction fields if updating, and enter Aadhaar & address details.",
                },
                {
                  icon: UploadCloud,
                  step: "Step 2",
                  title: "Upload KYC Documents",
                  desc: "Upload Aadhaar Card, Passport Photograph, Signature, and existing PAN copy securely into our vault.",
                },
                {
                  icon: CreditCard,
                  step: "Step 3",
                  title: "Pay Online & Get Order ID",
                  desc: "Complete UPI / Card / NetBanking checkout and receive an instant automatic Order ID (JT-PAN-2026-XXXXXX).",
                },
                {
                  icon: FileCheck2,
                  step: "Step 4",
                  title: "WhatsApp Alert & Slip PDF",
                  desc: "After Protean / UTIITSL filing, get an automatic WhatsApp alert and download your official PDF slip.",
                },
              ].map((s) => (
                <div
                  key={s.title}
                  className="rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-[#f4faf6] to-white p-3 sm:p-5 flex flex-col justify-between min-w-0"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-white border border-emerald-200 text-[#0b6e3b] shadow-2xs shrink-0">
                        <s.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                        {s.step}
                      </span>
                    </div>
                    <h3 className="mt-2.5 sm:mt-4 font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                      {s.title}
                    </h3>
                    <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Authorized Provider Processing Pipeline */}
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-[#fffdf5] via-[#f8fcfa] to-[#eef8f1] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black text-[#084c27]">
                  <Award className="h-5 w-5 text-[#0b6e3b]" />
                  Live Tracking Status Milestones
                </div>
                <span className="text-xs font-bold text-amber-900 bg-amber-100 border border-amber-200 rounded-full px-3 py-1">
                  Authorized Protean (NSDL) &amp; UTIITSL Processing
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs sm:text-sm">
                {[
                  {
                    status: "1. Order Paid",
                    detail: "Automatic Order ID generated & queued",
                  },
                  {
                    status: "2. Under Verification",
                    detail: "Admin checks Aadhaar, photo & signature",
                  },
                  {
                    status: "3. Submitted to Provider",
                    detail: "Filed via authorized Protean / UTIITSL portal",
                  },
                  {
                    status: "4. Slip Ready (PDF)",
                    detail: "Ack No. updated, PDF uploaded & WhatsApp sent",
                  },
                ].map((m) => (
                  <div
                    key={m.status}
                    className="rounded-xl bg-white border border-emerald-100 p-3.5"
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-[#0b6e3b]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{m.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{m.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100"
              >
                <Search className="h-4 w-4" /> Track Existing Order
              </Link>
              <a
                href="#documents"
                className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-50"
              >
                <ShieldCheck className="h-4 w-4" /> View Required Documents
              </a>
            </div>
          </div>
        </section>

        {/* MERGED REQUIRED DOCUMENTS CHECKLIST (Marriage Certificate + Online PAN) */}
        <section id="documents" className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">
              Marriage Certificate — Required Documents
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {/* Husband & Wife */}
            <div className="rounded-3xl border border-emerald-200 bg-white shadow-xs overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-[#e2f2e6] to-[#eef8f0] px-6 py-4 border-b border-emerald-100 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0b6e3b] shadow-2xs">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0d2e1c]">
                    Husband &amp; Wife
                  </h3>
                  <div className="text-xs font-semibold text-emerald-700">
                    Both Applicants Identity &amp; Age Proof
                  </div>
                </div>
              </div>
              <ul className="p-6 space-y-3 text-sm text-slate-700 flex-1">
                {[
                  {
                    doc: "Aadhaar Card",
                    note: "Original + clear photocopy of both partners",
                  },
                  {
                    doc: "PAN Card",
                    note: "Required for identity & name verification",
                  },
                  {
                    doc: "School Leaving Certificate",
                    note: "Or Birth Certificate / Passport for DOB proof",
                  },
                ].map((item) => (
                  <li key={item.doc} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                    <div>
                      <div className="font-bold text-slate-900">{item.doc}</div>
                      <div className="text-xs text-slate-500">{item.note}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4 Witnesses */}
            <div className="rounded-3xl border border-emerald-200 bg-white shadow-xs overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-[#e2f2e6] to-[#eef8f0] px-6 py-4 border-b border-emerald-100 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0b6e3b] shadow-2xs">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0d2e1c]">
                    4 Witnesses
                  </h3>
                  <div className="text-xs font-semibold text-emerald-700">
                    Mandatory Witness Verification
                  </div>
                </div>
              </div>
              <ul className="p-6 space-y-3 text-sm text-slate-700 flex-1">
                {[
                  {
                    doc: "Aadhaar Card Copy of All 4 Witnesses",
                    note: "Clear front & back copies of all 4 adult witnesses",
                  },
                  {
                    doc: "Witness Sign-off at Appointment",
                    note: "Witnesses appear briefly during registrar verification",
                  },
                  {
                    doc: "Pre-Check Available",
                    note: "Share photos on WhatsApp before visiting Wadala",
                  },
                ].map((item) => (
                  <li key={item.doc} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                    <div>
                      <div className="font-bold text-slate-900">{item.doc}</div>
                      <div className="text-xs text-slate-500">{item.note}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Additional Documents */}
            <div className="rounded-3xl border border-emerald-200 bg-white shadow-xs overflow-hidden flex flex-col">
              <div className="bg-gradient-to-r from-[#e2f2e6] to-[#eef8f0] px-6 py-4 border-b border-emerald-100 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0b6e3b] shadow-2xs">
                  <FileCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#0d2e1c]">
                    Additional Documents
                  </h3>
                  <div className="text-xs font-semibold text-emerald-700">
                    Ceremony &amp; Marriage Proof
                  </div>
                </div>
              </div>
              <ul className="p-6 space-y-3 text-sm text-slate-700 flex-1">
                {[
                  {
                    doc: "Nikah Nama / Religious Certificate",
                    note: "Official proof of solemnized marriage",
                  },
                  {
                    doc: "Wedding Invitation Card",
                    note: "Printed wedding card showing date & venue",
                  },
                  {
                    doc: "Passport Photos & Marriage Photo",
                    note: "Recent joint ceremony photo for registration file",
                  },
                ].map((item) => (
                  <li key={item.doc} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                    <div>
                      <div className="font-bold text-slate-900">{item.doc}</div>
                      <div className="text-xs text-slate-500">{item.note}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-7">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-emerald-100 pb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-[#084c27]">
                  <CreditCard className="h-3.5 w-3.5" />
                  Online PAN Card Upload Checklist
                </span>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-black text-[#082d1a]">
                  Documents for New PAN &amp; PAN Correction
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Upload files in JPG, PNG, WebP, or PDF format (up to 5MB each)
                  directly inside our online application wizard.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/apply/pan?type=NEW_PAN"
                  className="rounded-full bg-[#0b6e3b] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#08522a]"
                >
                  Apply New PAN
                </Link>
                <Link
                  href="/apply/pan?type=PAN_CORRECTION"
                  className="rounded-full border-2 border-[#0b6e3b] bg-white px-5 py-2 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50"
                >
                  Apply PAN Correction
                </Link>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-[#f8fcfa] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-[#084c27]">
                    New PAN Card (Form 49A)
                  </h3>
                  <span className="rounded-full bg-white border border-emerald-200 px-3 py-0.5 text-xs font-bold text-[#0b6e3b] shrink-0">
                    3 Required Files
                  </span>
                </div>
                <div className="space-y-3 text-sm">
                  {[
                    {
                      icon: FileText,
                      title: "1. Aadhaar Card (Front & Back)",
                      desc: "Clear scan or combined PDF showing full 12-digit Aadhaar number, DOB, and address.",
                    },
                    {
                      icon: Camera,
                      title: "2. Recent Passport Photograph",
                      desc: "Clear front-facing color photograph against a light background (JPG/PNG).",
                    },
                    {
                      icon: PenTool,
                      title: "3. Applicant Signature",
                      desc: "Sign cleanly with black or blue ink on plain white paper and upload a cropped photo.",
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-xl bg-white border border-emerald-100 p-3.5"
                    >
                      <item.icon className="h-5 w-5 text-[#0b6e3b] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">{item.title}</div>
                        <p className="text-xs text-slate-600 mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-[#fffdf5] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-amber-950">
                    PAN Correction / Reprint (CSF)
                  </h3>
                  <span className="rounded-full bg-white border border-amber-200 px-3 py-0.5 text-xs font-bold text-amber-900 shrink-0">
                    All New PAN Docs + Existing PAN
                  </span>
                </div>
                <ul className="space-y-3 text-sm text-slate-700">
                  {[
                    "Aadhaar Card copy matching the corrected Name, DOB, or Address",
                    "Recent Passport Size Photograph & clear Signature on white paper",
                    "Existing 10-character PAN Number (mandatory in Step 1)",
                    "Copy of Existing PAN Card / supporting proof (recommended)",
                    "Select specific fields to update: Name, Father's Name, DOB, Gender, or Photo & Signature",
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#084c27]">
              <div className="flex items-center gap-2.5 font-semibold">
                <Lock className="h-5 w-5 text-[#0b6e3b] shrink-0" />
                <span>
                  All uploaded KYC documents are stored in Janta Telecom&apos;s
                  private vault and are accessible only to our authorized admin
                  operator.
                </span>
              </div>
              <span className="font-mono text-xs font-bold bg-white border border-emerald-200 rounded-full px-3 py-1 shrink-0">
                JPG • PNG • WebP • PDF (Max 5MB)
              </span>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:px-9 sm:py-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black">
                Ready to Start Your Application?
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                Apply online for PAN Card or message our Wadala team on WhatsApp
                for Marriage Certificate support.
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
