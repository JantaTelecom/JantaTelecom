import Image from "next/image";
import Link from "next/link";
import {
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  FileText,
  Lock,
  MessageCircle,
  PenTool,
  Phone,
  RefreshCw,
  ShieldCheck,
  UploadCloud,
  UserCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { JANTA_CONTACT } from "@/lib/constants";

export default function DocumentsPage() {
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
                  <ClipboardCheck className="h-4 w-4 text-[#0b6e3b]" />
                  Zero-Error Document Checklists
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  Required Documents{" "}
                  <span className="text-[#0b6e3b]">Checklist &amp; Guide</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Keep these verified documents ready for hassle-free{" "}
                  <strong>Maharashtra Marriage Certificate</strong> registration or
                  instant online <strong>New PAN / PAN Correction</strong> uploads.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/apply/pan?type=NEW_PAN"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    <UploadCloud className="h-4 w-4" />
                    Upload &amp; Apply PAN
                  </Link>
                  <Link
                    href="/apply/pan?type=PAN_CORRECTION"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    <RefreshCw className="h-4 w-4" />
                    PAN Correction
                  </Link>
                  <a
                    href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
                      "Hello Janta Telecom, please verify my documents before submission."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <MessageCircle className="h-4 w-4 text-[#0b6e3b]" />
                    Pre-Check on WhatsApp
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
                  {[
                    { icon: ShieldCheck, label: "Pre-Verified KYC" },
                    { icon: Lock, label: "Private Vault" },
                    { icon: FileCheck2, label: "Zero Rejections" },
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
                      src="/images/doc-verification.jpg"
                      alt="Organized legal folders and verified documentation"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          Free Document Review
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          Checked Before Official Filing
                        </div>
                      </div>
                      <Link
                        href="/process"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        View Process
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MARRIAGE CERTIFICATE DOCUMENT CHECKLIST */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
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
        </section>

        {/* ONLINE PAN CARD DOCUMENTS & UPLOAD TIPS */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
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
                  className="rounded-full bg-[#0b6e3b] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#08522a]"
                >
                  Apply New PAN
                </Link>
                <Link
                  href="/apply/pan?type=PAN_CORRECTION"
                  className="rounded-full border-2 border-[#0b6e3b] bg-white px-5 py-2 text-xs sm:text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50"
                >
                  Apply PAN Correction
                </Link>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {/* New PAN Card Uploads */}
              <div className="rounded-2xl border border-emerald-200 bg-[#f8fcfa] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-[#084c27]">
                    New PAN Card (Form 49A)
                  </h3>
                  <span className="rounded-full bg-white border border-emerald-200 px-3 py-0.5 text-xs font-bold text-[#0b6e3b]">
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

              {/* PAN Correction Uploads */}
              <div className="rounded-2xl border border-amber-200 bg-[#fffdf5] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-amber-950">
                    PAN Correction / Reprint (CSF)
                  </h3>
                  <span className="rounded-full bg-white border border-amber-200 px-3 py-0.5 text-xs font-bold text-amber-900">
                    All New PAN Docs + Existing PAN
                  </span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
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

            {/* Security & Format Strip */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#084c27]">
              <div className="flex items-center gap-2.5 font-semibold">
                <Lock className="h-5 w-5 text-[#0b6e3b] shrink-0" />
                <span>
                  All uploaded KYC documents are stored in Janta Telecom&apos;s
                  private vault and are accessible only to you and our authorized
                  admin operator.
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
                Not Sure If Your Documents Are Complete?
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                Send photos of your documents on WhatsApp for a quick free
                verification by our Wadala team.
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
                Send on WhatsApp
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
