import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, FileCheck2, Phone, QrCode, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";
import { listServiceCatalog } from "@/lib/db";
import { getDigitalModuleBySlug } from "@/lib/modules";

export const dynamic = "force-dynamic";

export default async function ServiceModuleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mod = getDigitalModuleBySlug(slug);
  if (!mod) {
    notFound();
  }

  const catalog = listServiceCatalog(false).filter((c) => c.moduleSlug === mod.slug);
  const isPan = mod.slug === "pan-card";

  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />

      <main className="flex-1 space-y-10 pb-14">
        <section className="bg-gradient-to-br from-[#eef7f0] via-white to-[#fef8e2] border-b border-emerald-100">
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-1 text-xs font-extrabold text-[#084c27]">
              <ShieldCheck className="h-4 w-4 text-[#0b6e3b]" />
              {mod.category}
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#082d1a]">
              {mod.title}
            </h1>
            <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
              {mod.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href={isPan ? "/apply/pan" : `/apply/${mod.slug}`}
                className="rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110"
              >
                Apply Online Now
              </Link>
              <a
                href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
                  `Hello Janta Telecom, I want to inquire about ${mod.title}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Enquiry on WhatsApp
              </a>
              {mod.supportsQrVerification && (
                <Link
                  href="/verify/JT-QR-NN-2026001"
                  className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-950 hover:bg-amber-100"
                >
                  <QrCode className="h-4 w-4" />
                  Preview QR Verification
                </Link>
              )}
            </div>

            {mod.complianceNote && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm sm:text-xs font-semibold text-amber-950 max-w-3xl">
                {mod.complianceNote}
              </div>
            )}
          </div>
        </section>

        {/* Sub-service pricing cards */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <h2 className="text-2xl font-black text-[#082d1a]">
            Available Options &amp; Charges
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {catalog.map((sub) => (
              <div
                key={sub.subServiceKey}
                className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-[#0b6e3b]">
                      {sub.timeline}
                    </span>
                    <span className="text-2xl font-black text-[#084c27]">
                      ₹{sub.price}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                    {sub.subServiceName}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{sub.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <Link
                    href={
                      isPan
                        ? `/apply/pan?type=${sub.subServiceKey}`
                        : `/apply/${mod.slug}?sub=${sub.subServiceKey}`
                    }
                    className="inline-flex w-full items-center justify-center rounded-full bg-[#0b6e3b] px-4 py-2.5 text-sm sm:text-xs font-bold text-white hover:bg-[#08522a]"
                  >
                    Apply Online
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Required Docs + Process */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-lg font-black text-[#082d1a]">
              <FileCheck2 className="h-5 w-5 text-[#0b6e3b]" />
              Required Documents Checklist
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {mod.requiredDocs.map((d) => (
                <li key={d} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <div className="text-lg font-black text-[#082d1a]">
              4-Step Application Process
            </div>
            <div className="space-y-3">
              {mod.processSteps.map((st, idx) => (
                <div key={st} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0b6e3b] text-xs font-black text-white">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-slate-700 pt-0.5">{st}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Support Strip */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#074d28] to-[#0c6c39] p-6 sm:px-9 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xl font-black">
                Need Assistance with {mod.title}?
              </div>
              <div className="text-sm text-emerald-100">
                Wadala West Main Branch &amp; Wadala East BPT Market Branch
              </div>
            </div>
            <a
              href={`tel:${JANTA_CONTACT.phones[0]}`}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-[#084c27]"
            >
              <Phone className="h-4 w-4 text-[#0b6e3b]" />
              Call {JANTA_CONTACT.phones[0]}
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
