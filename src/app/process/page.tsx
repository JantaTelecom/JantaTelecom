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
import { getSitePageContent } from "@/lib/site-pages";
import { safeSiteHref, safeSiteImageUrl } from "@/lib/site-page-defaults";

export const dynamic = "force-dynamic";

export default async function ProcessPage() {
  const content = await getSitePageContent("process");
  const { hero, marriage, pan, documents, bottomCta } = content;
  const highlightIcons = [ShieldCheck, Zap, UserCheck];
  const panStepIcons = [FileText, UploadCloud, CreditCard, FileCheck2];
  const marriageGroupIcons = [Users, UserCheck, FileCheck2];
  const newPanItemIcons = [FileText, Camera, PenTool];
  const heroActionIcons = [CreditCard, ClipboardCheck, FileCheck2, Search];
  const heroActionStyles = [
    "inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition",
    "inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition",
    "inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition",
    "inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-50 transition",
  ];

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
                  {hero.eyebrow}
                </span>

                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  {hero.title}{" "}
                  <span className="text-[#0b6e3b]">{hero.accent}</span>
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                  {hero.description}
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  {hero.actions.map((action, index) => {
                    const Icon = heroActionIcons[index % heroActionIcons.length];
                    return (
                      <Link key={`${action.label}-${index}`} href={safeSiteHref(action.href)} className={heroActionStyles[index % heroActionStyles.length]}>
                        <Icon className="h-4 w-4" />{action.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
                  {hero.highlights.map((label, index) => {
                    const Icon = highlightIcons[index % highlightIcons.length];
                    return (
                    <div
                      key={`${label}-${index}`}
                      className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-white/90 px-3 py-2 text-xs font-bold text-[#084c27]"
                    >
                      <Icon className="h-4 w-4 text-[#0b6e3b] shrink-0" />
                      <span>{label}</span>
                    </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-emerald-200 bg-white p-3 shadow-lg">
                  <div className="relative h-60 sm:h-72 w-full overflow-hidden rounded-2xl">
                    {safeSiteImageUrl(hero.image.url) && (
                      <Image
                        src={safeSiteImageUrl(hero.image.url)}
                        alt={hero.image.alt}
                        fill
                        priority
                        unoptimized
                        className="object-cover"
                      />
                    )}
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">
                          {hero.imageLabel}
                        </div>
                        <div className="text-sm font-black text-slate-900">
                          {hero.imageTitle}
                        </div>
                      </div>
                      <a
                        href={safeSiteHref(hero.imageCtaHref, "/contact")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0"
                      >
                        {hero.imageCta}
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
              {marriage.heading}
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-4">
              {marriage.steps.map((item, index) => (
                <div
                  key={`${item.step}-${index}`}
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
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5">
            {marriage.images.map((image, index) => (
              <div key={`${image.url}-${index}`} className={`rounded-3xl overflow-hidden border border-emerald-200 bg-white shadow-xs relative ${index === 0 ? "flex-1 min-h-[240px]" : "h-44"}`}>
                {safeSiteImageUrl(image.url) && (
                  <Image
                    src={safeSiteImageUrl(image.url)}
                    alt={image.alt}
                    fill
                    unoptimized
                    className={index === 0 ? "object-cover object-bottom" : "object-cover"}
                  />
                )}
                {index === 0 && (
                  <div className="absolute top-4 inset-x-0 text-center">
                    <span className="inline-block rounded-2xl bg-white/90 backdrop-blur-xs px-5 py-1.5 font-black text-[#083d20] text-sm shadow-2xs">
                      {marriage.imageLabel}
                    </span>
                  </div>
                )}
              </div>
            ))}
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
                  {pan.eyebrow}
                </span>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-black text-[#082d1a]">
                  {pan.heading}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {pan.description}
                </p>
              </div>
              <Link
                href={safeSiteHref(pan.applicationHref, "/apply/pan")}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-sm hover:brightness-110 shrink-0"
              >
                {pan.applicationLabel}
              </Link>
            </div>

            {/* Customer 4 Steps */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {pan.steps.map((step, index) => {
                const Icon = panStepIcons[index % panStepIcons.length];
                return (
                <div
                  key={`${step.step}-${index}`}
                  className="rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-[#f4faf6] to-white p-3 sm:p-5 flex flex-col justify-between min-w-0"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-white border border-emerald-200 text-[#0b6e3b] shadow-2xs shrink-0">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                        {step.step}
                      </span>
                    </div>
                    <h3 className="mt-2.5 sm:mt-4 font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                      {step.title}
                    </h3>
                    <p className="mt-1 sm:mt-1.5 text-[13px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
                );
              })}
            </div>

            {/* Authorized Provider Processing Pipeline */}
            <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-[#fffdf5] via-[#f8fcfa] to-[#eef8f1] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-black text-[#084c27]">
                  <Award className="h-5 w-5 text-[#0b6e3b]" />
                  {pan.statusHeading}
                </div>
                <span className="text-xs font-bold text-amber-900 bg-amber-100 border border-amber-200 rounded-full px-3 py-1">
                  {pan.statusLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs sm:text-sm">
                {pan.milestones.map((milestone, index) => (
                  <div
                    key={`${milestone.status}-${index}`}
                    className="rounded-xl bg-white border border-emerald-100 p-3.5"
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-[#0b6e3b]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{milestone.status}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{milestone.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={safeSiteHref(pan.trackHref, "/track")}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100"
              >
                <Search className="h-4 w-4" />                 {pan.trackLabel}
              </Link>
              <a
                href={safeSiteHref(pan.documentsHref, "#documents")}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-white px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-50"
              >
                <ShieldCheck className="h-4 w-4" /> {pan.documentsLabel}
              </a>
            </div>
          </div>
        </section>

        {/* MERGED REQUIRED DOCUMENTS CHECKLIST (Marriage Certificate + Online PAN) */}
        <section id="documents" className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">
              {documents.marriageHeading}
            </h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {documents.marriageGroups.map((group, index) => {
              const Icon = marriageGroupIcons[index % marriageGroupIcons.length];
              return (
                <div key={`${group.title}-${index}`} className="rounded-3xl border border-emerald-200 bg-white shadow-xs overflow-hidden flex flex-col">
                  <div className="bg-gradient-to-r from-[#e2f2e6] to-[#eef8f0] px-6 py-4 border-b border-emerald-100 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0b6e3b] shadow-2xs">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-[#0d2e1c]">{group.title}</h3>
                      <div className="text-xs font-semibold text-emerald-700">{group.subtitle}</div>
                    </div>
                  </div>
                  <ul className="p-6 space-y-3 text-sm text-slate-700 flex-1">
                    {group.items.map((item, itemIndex) => (
                      <li key={`${item.document}-${itemIndex}`} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                        <div>
                          <div className="font-bold text-slate-900">{item.document}</div>
                          <div className="text-xs text-slate-500">{item.note}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-7">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-emerald-100 pb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-[#084c27]">
                  <CreditCard className="h-3.5 w-3.5" />
                  {documents.panEyebrow}
                </span>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-black text-[#082d1a]">
                  {documents.panHeading}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {documents.panDescription}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={safeSiteHref(documents.newPanActionHref, "/apply/pan?type=NEW_PAN")}
                  className="rounded-full bg-[#0b6e3b] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#08522a]"
                >
                  {documents.newPanActionLabel}
                </Link>
                <Link
                  href={safeSiteHref(documents.correctionActionHref, "/apply/pan?type=PAN_CORRECTION")}
                  className="rounded-full border-2 border-[#0b6e3b] bg-white px-5 py-2 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50"
                >
                  {documents.correctionActionLabel}
                </Link>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-[#f8fcfa] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-[#084c27]">
                    {documents.newPanHeading}
                  </h3>
                  <span className="rounded-full bg-white border border-emerald-200 px-3 py-0.5 text-xs font-bold text-[#0b6e3b] shrink-0">
                    {documents.newPanCount}
                  </span>
                </div>
                <div className="space-y-3 text-sm">
                  {documents.newPanItems.map((item, index) => {
                    const Icon = newPanItemIcons[index % newPanItemIcons.length];
                    return (
                    <div
                      key={`${item.title}-${index}`}
                      className="flex items-start gap-3 rounded-xl bg-white border border-emerald-100 p-3.5"
                    >
                      <Icon className="h-5 w-5 text-[#0b6e3b] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-slate-900">{item.title}</div>
                        <p className="text-xs text-slate-600 mt-0.5">{item.description}</p>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-[#fffdf5] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-amber-950">
                    {documents.correctionHeading}
                  </h3>
                  <span className="rounded-full bg-white border border-amber-200 px-3 py-0.5 text-xs font-bold text-amber-900 shrink-0">
                    {documents.correctionCount}
                  </span>
                </div>
                <ul className="space-y-3 text-sm text-slate-700">
                  {documents.correctionItems.map((item, index) => (
                    <li key={`${item}-${index}`} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#084c27]">
              <div className="flex items-center gap-2.5 font-semibold">
                <Lock className="h-5 w-5 text-[#0b6e3b] shrink-0" />
                <span>
                  {documents.privacyNote}
                </span>
              </div>
              <span className="font-mono text-xs font-bold bg-white border border-emerald-200 rounded-full px-3 py-1 shrink-0">
                {documents.fileTypes}
              </span>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:px-9 sm:py-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black">
                {bottomCta.heading}
              </h2>
              <p className="text-sm text-emerald-100 mt-1">
                {bottomCta.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={safeSiteHref(bottomCta.whatsappHref, "/contact")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-[#084c27] hover:bg-emerald-50 transition"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#0b6e3b]" />
                {bottomCta.whatsappLabel}
              </a>
              <a
                href={safeSiteHref(bottomCta.phoneHref, "/contact")}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
              >
                <Phone className="h-4 w-4" />
                {bottomCta.phoneLabel}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
