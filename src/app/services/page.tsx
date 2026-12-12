import Link from "next/link";
import { ArrowRight, CreditCard, ShieldCheck } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ServiceCard } from "@/components/ServiceCard";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";
import { DIGITAL_MODULES } from "@/lib/modules";
import {
  getServiceCardData,
  HOMEPAGE_SERVICE_CARDS,
  type ServiceCardConfig,
} from "@/lib/service-catalog";
import { listServiceCatalog } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function ServicesPage() {
  const catalog = listServiceCatalog(false);
  const configuredSlugs = new Set(HOMEPAGE_SERVICE_CARDS.map((service) => service.slug));
  const directoryConfigs: ServiceCardConfig[] = [
    ...HOMEPAGE_SERVICE_CARDS,
    ...DIGITAL_MODULES.filter((module) => !configuredSlugs.has(module.slug)).map((module) => ({
      slug: module.slug,
      serviceKey: module.defaultSubServices[0]?.key || `${module.slug.toUpperCase()}_SERVICE`,
      title: module.title,
      description: module.tagline,
      category: module.category,
      icon: "document",
    })),
  ];

  return (
    <div className="min-h-screen bg-[var(--jt-surface)] text-[var(--jt-ink)]">
      <Navbar />
      <main>
        <section className="border-b border-[var(--jt-line)] bg-white">
          <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:py-16">
            <div>
              <p className="text-sm font-bold text-[var(--jt-green)]">Complete services directory</p>
              <h1 className="mt-3 max-w-2xl text-4xl font-black leading-[1.05] tracking-[-0.035em] text-[var(--jt-ink)] sm:text-5xl">
                Documentation help for everyday government work.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--jt-muted)]">
                Review service options, live fees and document requirements. Apply online where a guided flow is available, or contact our Wadala desk for help.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="#directory" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white transition hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]">
                  Browse directory <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--jt-line)] bg-[var(--jt-mint)] px-5 text-sm font-bold text-[var(--jt-green-dark)] transition hover:border-[var(--jt-green)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp enquiry
                </a>
              </div>
            </div>
            <div className="rounded-[1.5rem] bg-[var(--jt-green-dark)] p-6 text-white sm:p-8">
              <ShieldCheck className="h-7 w-7 text-emerald-200" aria-hidden="true" />
              <h2 className="mt-8 text-2xl font-black">One catalog, one clear next step.</h2>
              <p className="mt-3 text-sm leading-6 text-emerald-50">
                Prices shown here are the same live catalog used by service detail pages, application forms and the admin pricing manager.
              </p>
              <Link href="/track" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-[var(--jt-green-dark)] transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Track an existing order <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section id="directory" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold text-[var(--jt-green)]">All service modules</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.025em] text-[var(--jt-ink)]">Choose what you need help with</h2>
            </div>
            <span className="text-sm font-semibold text-[var(--jt-muted)]">{directoryConfigs.length} service areas</span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {directoryConfigs.map((config) => (
              <ServiceCard key={config.slug} service={getServiceCardData(catalog, config)} />
            ))}
          </div>
        </section>

        <section className="border-y border-[var(--jt-line)] bg-white">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--jt-green)]"><CreditCard className="h-4 w-4" aria-hidden="true" /> PAN application portal</div>
              <h2 className="mt-2 text-2xl font-black text-[var(--jt-ink)]">Apply for a new PAN or correction online.</h2>
              <p className="mt-1 text-sm text-[var(--jt-muted)]">Upload documents, receive an Order ID and download your acknowledgement slip.</p>
            </div>
            <Link href="/apply/pan" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-5 text-sm font-bold text-white transition hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]">Open PAN portal <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
