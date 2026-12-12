import Image from "next/image";
import Link from "next/link";
import {
  CreditCard,
  FileCheck2,
  HelpCircle,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";

const PAN_FAQS: FaqItem[] = [
  {
    q: "How do I apply for New PAN or PAN Correction online?",
    a: "Open the PAN Portal (/apply/pan), select New PAN Card (Form 49A) or PAN Correction (CSF Form), enter your personal details, upload Aadhaar Card, Photo, and Signature, and complete online payment. You immediately receive an automatic Order ID.",
  },
  {
    q: "When and where can I download my Acknowledgement Slip PDF?",
    a: "After our admin verifies your documents, files your form through an authorized PAN service provider (Protean NSDL or UTIITSL), enters your 15-digit Acknowledgement Number, and uploads the official slip PDF, you can download it directly from your Customer Portal (/customer).",
  },
  {
    q: "How do automatic WhatsApp notifications work?",
    a: "As soon as the admin uploads your final Acknowledgement Slip PDF and marks your order as Slip Ready, the system automatically triggers a WhatsApp notification to your registered mobile number with your Order ID, Acknowledgement Number, and download link.",
  },
  {
    q: "Can I update my Name, DOB, Father's Name, or Photo/Signature on an existing PAN?",
    a: "Yes. Choose PAN Correction / Update in Step 1 of the application wizard, enter your existing 10-character PAN number, check the exact fields you want corrected, and upload your supporting Aadhaar, photo, and signature.",
  },
  {
    q: "How do I track my PAN Card application status?",
    a: "Go to Track Order (/track) and enter your Order ID (e.g. JT-PAN-2026-000101) to view live progress from Paid & Pending Verification through Provider Filing to Slip Ready.",
  },
];

export default function FaqPage() {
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
                  <HelpCircle className="h-4 w-4 text-[#0b6e3b]" />
                  Help Centre &amp; Documentation Guidance
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  Frequently Asked{" "}
                  <span className="text-[#0b6e3b]">Questions</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  Quick, clear answers about{" "}
                  <strong>Marriage Certificate registration</strong>, required
                  documents, charges, and our{" "}
                  <strong>Online PAN Card &amp; Slip Download</strong> system.
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href="#marriage-faq"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition"
                  >
                    Marriage Certificate FAQs
                  </a>
                  <a
                    href="#pan-faq"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition"
                  >
                    <CreditCard className="h-4 w-4" />
                    Online PAN FAQs
                  </a>
                  <a
                    href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#0b6e3b]" />
                    Ask on WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-emerald-200 bg-white p-3 shadow-lg">
                  <div className="relative h-60 sm:h-68 w-full overflow-hidden rounded-2xl">
                    <Image
                      src="/images/mumbai-waterfront.jpg"
                      alt="Mumbai Waterfront Skyline"
                      fill
                      priority
                      className="object-cover"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          Wadala Support Desk
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          Expert Answers Anytime
                        </div>
                      </div>
                      <Link
                        href="/contact"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        Contact Us
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TWO FAQ ACCORDION CATEGORIES */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-2">
          {/* Marriage Certificate FAQs */}
          <div
            id="marriage-faq"
            className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-[#0b6e3b]">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-[#0c2d1b]">
                  Marriage Certificate FAQs
                </h2>
                <p className="text-xs text-slate-500">
                  Maharashtra registration timelines, presence &amp; documents
                </p>
              </div>
            </div>

            <FaqAccordion defaultOpen={0} />
          </div>

          {/* Online PAN Card FAQs */}
          <div
            id="pan-faq"
            className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-emerald-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-[#0b6e3b]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-[#0c2d1b]">
                  Online PAN Card &amp; Slip PDF FAQs
                </h2>
                <p className="text-xs text-slate-500">
                  New PAN, PAN Correction, Order ID tracking &amp; WhatsApp alerts
                </p>
              </div>
            </div>

            <FaqAccordion items={PAN_FAQS} defaultOpen={0} />
          </div>
        </section>

        {/* 3 HELPFUL PORTAL CARDS */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                image: "/images/pan-digital-service.jpg",
                icon: CreditCard,
                title: "Apply New PAN / Correction",
                desc: "Start your 4-step online PAN application and receive an instant Order ID.",
                href: "/apply/pan",
                cta: "Open PAN Portal",
              },
              {
                image: "/images/doc-verification.jpg",
                icon: FileCheck2,
                title: "Check Required Documents",
                desc: "Review full checklists for Marriage Certificate and PAN KYC uploads.",
                href: "/documents",
                cta: "View Documents",
              },
              {
                image: "/images/marriage-desk.jpg",
                icon: Search,
                title: "Track Order & Download Slip",
                desc: "Check live application status or log in to download your PDF slip.",
                href: "/customer",
                cta: "Customer Portal",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-emerald-200 bg-white overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 w-full">
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 font-extrabold text-base text-[#082d1a]">
                      <card.icon className="h-4 w-4 text-[#0b6e3b]" />
                      <span>{card.title}</span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <Link
                    href={card.href}
                    className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-bold text-[#084c27] hover:bg-[#0b6e3b] hover:text-white hover:border-[#0b6e3b] transition"
                  >
                    {card.cta}
                  </Link>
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
                Still Have a Question? Talk to Us Directly
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                Our Wadala documentation experts are ready to help on WhatsApp or
                phone.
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
