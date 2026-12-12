import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileCheck2,
  FileSignature,
  FileText,
  Headphones,
  HeartHandshake,
  MapPinHouse,
  Phone,
  Search,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ServiceCard } from "@/components/ServiceCard";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";
import {
  getNikahPackages,
  getServiceCardData,
  HOMEPAGE_SERVICE_CARDS,
} from "@/lib/service-catalog";
import { listServiceCatalog } from "@/lib/db";
import { getActiveHeroBanner } from "@/lib/cms";

export const dynamic = "force-dynamic";

const FAQS = [
  {
    q: "Can I apply for more than one service?",
    a: "Yes. Choose a service, review its documents and fee, then submit an application or WhatsApp enquiry. Our team can guide you through multiple applications.",
  },
  {
    q: "Are the prices shown on the website current?",
    a: "The public service pages use the live service catalog. For government charges, timelines and document requirements, our team confirms the applicable details before processing.",
  },
  {
    q: "How do I send my documents?",
    a: "Use the online application flow where available, or message Janta Telecom on WhatsApp for document guidance and a secure next step.",
  },
  {
    q: "Can I track an application?",
    a: "Yes. Applications submitted through the portal receive an Order ID that can be followed from the Track Application page.",
  },
];

const HOT_SERVICES: {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Marriage Certificate",
    description: "Registration support, document checks and appointment guidance.",
    href: "/apply/marriage-certificate",
    icon: HeartHandshake,
  },
  {
    title: "Nikah Nama",
    description: "Typed English, Hindi and Urdu certificates with QR verification.",
    href: "/apply/nikah-nama",
    icon: FileSignature,
  },
  {
    title: "Gazette",
    description: "Name, surname, religion and date-of-birth publication support.",
    href: "/apply/gazette",
    icon: FileText,
  },
  {
    title: "Aadhaar Address Change",
    description: "Guidance for address updates and supporting document submission.",
    href: "/apply/aadhaar",
    icon: MapPinHouse,
  },
  {
    title: "PAN Card",
    description: "Apply online for a new PAN, correction, reprint or minor PAN.",
    href: "/apply/pan",
    icon: CreditCard,
  },
];

function money(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default async function HomePage() {
  const heroBanner = await getActiveHeroBanner();
  const catalog = listServiceCatalog(false);
  const serviceCards = HOMEPAGE_SERVICE_CARDS.map((config) =>
    getServiceCardData(catalog, config)
  );
  const marriageTiers = catalog.filter((item) => item.moduleSlug === "marriage-certificate");
  const nikahPackages = getNikahPackages(catalog);

  return (
    <div className="min-h-screen bg-[var(--jt-surface)] text-[var(--jt-ink)]">
      <Navbar />

      <main>
        <section className="relative isolate overflow-hidden border-b border-[var(--jt-line)] bg-white">
          <div className="relative h-[235px] sm:absolute sm:inset-0 sm:h-auto">
            <Image
              src={heroBanner?.image_url || "/images/Verified Documents Workspace.png"}
              alt={heroBanner?.alt_text || "Verified documents arranged on a workspace"}
              fill
              priority
              sizes="100vw"
              unoptimized={Boolean(heroBanner?.image_url)}
              className="object-cover object-[70%_center] sm:object-[85%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent sm:hidden" />
            <div className="absolute inset-0 hidden sm:block bg-[linear-gradient(90deg,rgba(255,255,255,0.98)_0%,rgba(255,255,255,0.94)_34%,rgba(255,255,255,0.64)_54%,rgba(255,255,255,0.05)_84%)]" />
          </div>
          <div className="relative mx-auto flex min-h-0 w-full max-w-7xl items-center px-4 py-10 sm:min-h-[610px] sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="jt-reveal min-w-0 w-full max-w-2xl">
              <p className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--jt-green-dark)] shadow-sm backdrop-blur-sm sm:text-sm sm:tracking-normal">
                {heroBanner?.eyebrow || "Official documentation services"}
              </p>
              <p className="mt-5 text-sm font-bold text-[var(--jt-green)]">Janta Telecom · Wadala, Mumbai</p>
              <h1 className="mt-4 max-w-xl text-4xl font-black leading-[0.98] tracking-[-0.035em] text-[var(--jt-ink)] sm:text-6xl">
                {(heroBanner?.title || "Every document.\nOne trusted desk.").split("\n").map((line, index) => (
                  <span key={line + index} className="block">{line}</span>
                ))}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[var(--jt-muted)] sm:text-lg">
                {heroBanner?.subtitle || "Complete documentation and government service assistance for identity, welfare, licences, business registrations and civil documents."}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="#services"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:w-auto"
                >
                  {heroBanner?.cta_label || "Explore services"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
                    "Hello Janta Telecom, I need help with a documentation service."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-5 text-sm font-bold text-[var(--jt-green-dark)] shadow-sm backdrop-blur-sm transition-colors hover:border-[var(--jt-green)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:w-auto"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp us
                </a>
                <a
                  href={`tel:${JANTA_CONTACT.phones[0]}`}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white/75 px-5 text-sm font-bold text-[var(--jt-green-dark)] shadow-sm backdrop-blur-sm transition-colors hover:border-[var(--jt-green)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:w-auto"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call now
                </a>
              </div>
              <div className="mt-9 grid max-w-xl grid-cols-1 gap-3 border-t border-[var(--jt-line-soft)] pt-5 sm:grid-cols-3">
                {[
                  { icon: ShieldCheck, label: "Guided applications" },
                  { icon: FileCheck2, label: "Clear document lists" },
                  { icon: Headphones, label: "Local support" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-2 text-sm font-semibold text-[var(--jt-muted)]">
                    <Icon className="h-4 w-4 text-[var(--jt-green)]" aria-hidden="true" />
                    {label}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>

        <section id="hot-services" className="border-b border-[var(--jt-line)] bg-[var(--jt-surface)]">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-black tracking-[-0.025em] text-[var(--jt-ink)] sm:text-4xl">
                  Our Services
                </h2>
                <p className="mt-3 text-base leading-7 text-[var(--jt-muted)]">
                  Start with the services our customers request most often.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-[var(--jt-green-dark)] underline decoration-[var(--jt-line)] underline-offset-4 transition hover:decoration-[var(--jt-green)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:self-auto"
              >
                View all services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {HOT_SERVICES.map(({ title, description, href, icon: Icon }) => (
                <article
                  key={title}
                  className="group flex min-h-[252px] flex-col rounded-[1.35rem] border border-[var(--jt-line)] bg-white p-5 shadow-[0_16px_45px_rgba(18,66,43,0.07)] transition duration-300 hover:-translate-y-1 hover:border-[var(--jt-green)] hover:shadow-[0_22px_55px_rgba(18,66,43,0.14)]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--jt-mint)] text-[var(--jt-green)] transition duration-300 group-hover:bg-[var(--jt-green)] group-hover:text-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-lg font-black leading-tight text-[var(--jt-ink)]">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[var(--jt-muted)]">{description}</p>
                  <Link
                    href={href}
                    className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-4 text-sm font-bold text-white transition hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]"
                  >
                    Apply Now
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-bold text-[var(--jt-green)]">Services directory</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.025em] text-[var(--jt-ink)] sm:text-4xl">
                The services people visit us for most
              </h2>
              <p className="mt-3 text-base leading-7 text-[var(--jt-muted)]">
                Browse the essentials first. Each card leads to its service details and application flow.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[var(--jt-line)] bg-white px-4 text-sm font-bold text-[var(--jt-green-dark)] transition hover:border-[var(--jt-green)] hover:bg-[var(--jt-mint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:self-auto"
            >
              View all services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {serviceCards.map((service) => (
              <ServiceCard key={service.serviceKey} service={service} />
            ))}
          </div>
        </section>

        <section className="border-y border-[var(--jt-line)] bg-white">
          <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-16">
            <div className="rounded-[1.5rem] bg-[var(--jt-green-dark)] p-6 text-white sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-200">Marriage services</p>
                  <h2 className="mt-1 text-2xl font-black sm:text-3xl">Marriage Certificate</h2>
                </div>
              </div>
              <p className="mt-5 max-w-xl text-sm leading-6 text-emerald-50">
                Still an important part of our work, with clear pricing for older and newer registrations and end-to-end appointment guidance.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-3">
                {marriageTiers.slice(0, 3).map((tier) => (
                  <div key={tier.subServiceKey} className="rounded-xl border border-white/15 bg-white/10 p-3">
                    <p className="text-xs font-semibold text-emerald-100">{tier.subServiceName.replace("Marriage Certificate (", "").replace(")", "")}</p>
                    <p className="mt-1 text-xl font-black">{money(tier.price)}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/services/marriage-certificate"
                className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[var(--jt-green-dark)] transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Marriage Certificate details
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-[1.5rem] border border-[var(--jt-line)] bg-[var(--jt-surface)] p-6 sm:p-8">
              <p className="text-sm font-bold text-[var(--jt-green)]">Dedicated civil document desk</p>
              <h2 className="mt-2 text-2xl font-black text-[var(--jt-ink)] sm:text-3xl">Nikah Nama packages</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--jt-muted)]">
                Typed, polished and easy to share. Choose the package that fits your document needs.
              </p>
              <div className="mt-6 space-y-3">
                {nikahPackages.map((pkg, index) => (
                  <div key={pkg.subServiceKey} className="flex items-center justify-between gap-4 border-b border-[var(--jt-line-soft)] pb-3 last:border-0 last:pb-0">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--jt-mint)] text-xs font-black text-[var(--jt-green-dark)]">{index + 1}</span>
                      <span className="text-sm font-bold text-[var(--jt-ink)]">{pkg.subServiceName}</span>
                    </div>
                    <span className="shrink-0 text-lg font-black text-[var(--jt-green-dark)]">{money(pkg.price)}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/services/nikah-nama"
                className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white transition hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]"
              >
                Explore Nikah Nama
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-5 lg:grid-cols-3">
            {[
              { icon: Search, title: "Choose a service", copy: "Find the document or registration you need from the service directory." },
              { icon: ClipboardCheck, title: "Share your details", copy: "Review the checklist, submit the form or ask our team on WhatsApp." },
              { icon: CheckCircle2, title: "Track the next step", copy: "Receive your Order ID and updates as your application moves forward." },
            ].map(({ icon: Icon, title, copy }) => (
              <div key={title} className="flex gap-4 border-t-2 border-[var(--jt-green)] pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--jt-mint)] text-[var(--jt-green)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-[var(--jt-ink)]">{title}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[var(--jt-muted)]">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[var(--jt-green-dark)] text-white">
          <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8 lg:py-16">
            <div>
              <p className="text-sm font-bold text-emerald-200">Need a human answer?</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.025em] sm:text-4xl">Talk to the Janta Telecom team.</h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-emerald-50">
                Send the service name and your question. We will tell you what documents to keep ready and which application flow to use.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[var(--jt-green-dark)] transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp enquiry
                </a>
                <a
                  href={`tel:${JANTA_CONTACT.phones[0]}`}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-5 text-sm font-bold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call {JANTA_CONTACT.phones[0]}
                </a>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <Users className="h-5 w-5 text-emerald-200" aria-hidden="true" />
                <p className="mt-8 text-lg font-black">Local, practical guidance</p>
                <p className="mt-1 text-sm leading-6 text-emerald-100">Support from our Wadala documentation desk.</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
                <FileCheck2 className="h-5 w-5 text-emerald-200" aria-hidden="true" />
                <p className="mt-8 text-lg font-black">One clear checklist</p>
                <p className="mt-1 text-sm leading-6 text-emerald-100">Know what to prepare before you apply.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:px-8 lg:py-20">
          <div>
            <p className="text-sm font-bold text-[var(--jt-green)]">Questions, answered</p>
            <h2 className="mt-2 text-3xl font-black tracking-[-0.025em] text-[var(--jt-ink)]">Before you apply</h2>
            <p className="mt-3 max-w-md text-base leading-7 text-[var(--jt-muted)]">A quick overview of how online applications, document sharing and tracking work.</p>
          </div>
          <FaqAccordion items={FAQS} />
        </section>

        <section className="border-t border-[var(--jt-line)] bg-white">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold text-[var(--jt-green)]">From our customers</p>
                <h2 className="mt-2 text-3xl font-black tracking-[-0.025em] text-[var(--jt-ink)]">A better experience starts with clarity.</h2>
              </div>
              <Link href="/testimonials" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[var(--jt-green-dark)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]">
                Read all testimonials <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8"><TestimonialsCarousel /></div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
