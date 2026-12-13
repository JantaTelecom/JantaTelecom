import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Phone,
  Search,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqAccordion } from "@/components/FaqAccordion";
import { HeroCarousel } from "@/components/HeroCarousel";
import { ServiceCard } from "@/components/ServiceCard";
import { TestimonialsCarousel } from "@/components/TestimonialsCarousel";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";
import { getNikahPackages, getServiceCardData } from "@/lib/service-catalog";
import { getActiveHeroBanners, getPublicReviews } from "@/lib/cms";
import { getPublicCmsCatalog, getPublicCmsServices, getServiceCardConfig } from "@/lib/cms-catalog";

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

function money(value: number): string {
  return `\u20B9${value.toLocaleString("en-IN")}`;
}

export default async function HomePage() {
  const [heroBanners, reviews, services, catalog] = await Promise.all([
    getActiveHeroBanners(),
    getPublicReviews(),
    getPublicCmsServices(true),
    getPublicCmsCatalog(),
  ]);
  const featuredServiceCards = services
    .filter((service) => service.isFeatured)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((service) => getServiceCardData(catalog, getServiceCardConfig(service)));
  const directoryServiceCards = services
    .filter((service) => service.showInDirectory)
    .map((service) => getServiceCardData(catalog, getServiceCardConfig(service)));
  const marriageTiers = catalog.filter((item) => item.moduleSlug === "marriage-certificate");
  const nikahPackages = getNikahPackages(catalog);

  return (
    <div className="min-h-screen bg-[var(--jt-surface)] text-[var(--jt-ink)]">
      <Navbar />

      <main>
        <HeroCarousel banners={heroBanners} />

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
              {featuredServiceCards.map((service) => (
                <ServiceCard key={service.slug} service={service} />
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
            {directoryServiceCards.map((service) => (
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
                    <p className="mt-1 text-xl font-black leading-none tabular-nums">{money(tier.price)}</p>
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
                    <span className="shrink-0 text-lg font-black leading-none tabular-nums text-[var(--jt-green-dark)]">{money(pkg.price)}</span>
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
            <div className="mt-8"><TestimonialsCarousel reviews={reviews} /></div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
