import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  Award,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Lock,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  UserCheck,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PanApplicationWizard } from "@/components/PanApplicationWizard";
import { JANTA_CONTACT } from "@/lib/constants";

export default function ApplyPanPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />

      <main className="flex-1 space-y-10 pb-14">
        {/* Top Hero Showcase */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#eef7f0] via-white to-[#fef8e2] border-b border-emerald-100">
          <div className="mx-auto w-full max-w-7xl px-4 py-9 sm:px-6 lg:px-8 lg:py-11">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-1 text-xs font-extrabold text-[#084c27] shadow-2xs">
                  <CreditCard className="h-4 w-4 text-[#0b6e3b]" />
                  Janta Telecom Online PAN Portal
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  Apply Online for{" "}
                  <span className="text-[#0b6e3b]">New PAN or Correction</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Complete your PAN application in 4 quick steps—upload Aadhaar,
                  photograph &amp; signature, pay securely online, receive an
                  automatic Order ID, and download your official Acknowledgement Slip
                  PDF with automatic WhatsApp updates.
                </p>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href="/track"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-5 py-2 text-xs sm:text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    <Search className="h-4 w-4" />
                    Track Order Status
                  </Link>
                  <Link
                    href="/customer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2 text-xs sm:text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <FileCheck2 className="h-4 w-4 text-[#0b6e3b]" />
                    Customer Slip Download
                  </Link>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-5 py-2 text-xs sm:text-sm font-bold text-amber-950 hover:bg-amber-100 transition"
                  >
                    <ShieldCheck className="h-4 w-4 text-amber-700" />
                    Admin Portal
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-1 max-w-lg">
                  {[
                    { icon: Zap, label: "Instant Order ID" },
                    { icon: Lock, label: "Private Vault" },
                    { icon: UserCheck, label: "WhatsApp Alert" },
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
                  <div className="relative h-56 sm:h-64 w-full overflow-hidden rounded-2xl">
                    <Image
                      src="/images/pan-digital-service.jpg"
                      alt="Online PAN Card Application Portal"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          Authorized Processing
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          Protean (NSDL) &amp; UTIITSL
                        </div>
                      </div>
                      <a
                        href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        WhatsApp Help
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MAIN APPLICATION WORKSPACE + SIDEBAR GUIDE */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-7 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8">
              <Suspense
                fallback={
                  <div className="rounded-3xl border border-emerald-200 bg-white p-10 text-center text-sm text-slate-500">
                    Loading PAN application wizard...
                  </div>
                }
              >
                <PanApplicationWizard />
              </Suspense>
            </div>

            {/* Sticky Guidance & Portal Shortcuts Sidebar */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
              {/* Quick Portal Links */}
              <div className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-xs space-y-3.5">
                <div className="flex items-center gap-2 text-sm font-black text-[#084c27]">
                  <Award className="h-4 w-4 text-[#0b6e3b]" />
                  PAN Portal Quick Actions
                </div>
                <div className="grid gap-2.5 text-xs">
                  <Link
                    href="/track"
                    className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 font-bold text-[#084c27] hover:bg-emerald-100 transition flex items-center justify-between"
                  >
                    <span>Track Order by Order ID</span>
                    <Search className="h-4 w-4 text-[#0b6e3b]" />
                  </Link>
                  <Link
                    href="/customer"
                    className="rounded-xl border border-emerald-200 bg-white px-4 py-3 font-bold text-slate-800 hover:bg-emerald-50 transition flex items-center justify-between"
                  >
                    <span>Customer Login &amp; Slip PDF</span>
                    <FileCheck2 className="h-4 w-4 text-[#0b6e3b]" />
                  </Link>
                  <Link
                    href="/admin"
                    className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 font-bold text-amber-950 hover:bg-amber-100 transition flex items-center justify-between"
                  >
                    <span>Admin Processing Dashboard</span>
                    <ShieldCheck className="h-4 w-4 text-amber-800" />
                  </Link>
                </div>
              </div>

              {/* Documents Required Reminder */}
              <div className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-xs space-y-3">
                <div className="text-sm font-black text-[#084c27]">
                  Keep Ready Before Starting
                </div>
                <ul className="space-y-2 text-xs text-slate-700 font-medium">
                  {[
                    "Aadhaar Card (PDF / JPG / PNG, max 5MB)",
                    "Recent Passport Size Photograph",
                    "Signature on Plain White Paper",
                    "Existing 10-digit PAN (for PAN Correction / Reprint)",
                  ].map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-0.5" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Direct Support Card */}
              <div className="rounded-3xl bg-gradient-to-br from-[#074d28] to-[#0c6c39] p-6 text-white shadow-md space-y-4">
                <div>
                  <div className="text-base font-black">Need Assistance?</div>
                  <p className="text-xs text-emerald-100 mt-1 leading-relaxed">
                    Stuck uploading documents or correcting details? Message Janta
                    Telecom Wadala directly.
                  </p>
                </div>
                <div className="space-y-2.5">
                  <a
                    href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-black text-[#084c27] hover:bg-emerald-50 transition"
                  >
                    <MessageCircle className="h-4 w-4 text-[#0b6e3b]" />
                    Chat on WhatsApp
                  </a>
                  <a
                    href={`tel:${JANTA_CONTACT.phones[0]}`}
                    className="flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
                  >
                    <Phone className="h-4 w-4" />
                    Call {JANTA_CONTACT.phones[0]}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
