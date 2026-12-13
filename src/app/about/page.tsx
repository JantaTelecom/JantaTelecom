import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  FileCheck2,
  Headphones,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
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

export default async function AboutPage() {
  const content = await getSitePageContent("about");
  const { hero, pillars, highlights, eligibility, bottomCta } = content;
  const pillarIcons = [ShieldCheck, MapPin, FileCheck2, Award];
  const highlightIcons = [Zap, ShieldCheck, Headphones, UserCheck, Crown];
  const actionIcons = [CreditCard, FileCheck2, MapPin];
  const actionStyles = [
    "inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110 transition",
    "inline-flex items-center gap-2 rounded-full border-2 border-[#0b6e3b] bg-white px-6 py-2.5 text-sm font-bold text-[#0b6e3b] hover:bg-emerald-50 transition",
    "inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-[#084c27] hover:bg-emerald-100 transition",
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f5faf6] text-[#10291c]">
      <Navbar />
      <main className="flex-1 space-y-12 pb-14">
        <section className="relative overflow-hidden bg-gradient-to-br from-[#eef7f0] via-white to-[#fef8e2] border-b border-emerald-100">
          <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-4 py-1 text-xs font-extrabold text-[#084c27] shadow-2xs">
                  <Sparkles className="h-4 w-4 text-[#0b6e3b]" />
                  {hero.eyebrowPrefix} {hero.brandName}
                </span>
                <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight text-[#082d1a] leading-[1.08]">
                  {hero.title} <span className="text-[#0b6e3b]">{hero.accent}</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {hero.descriptionPrefix} <strong>{hero.brandName}</strong> {hero.descriptionSuffix}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  {hero.actions.map((action, index) => {
                    const Icon = actionIcons[index % actionIcons.length];
                    return (
                      <Link key={`${action.label}-${index}`} href={safeSiteHref(action.href)} className={actionStyles[index % actionStyles.length]}>
                        <Icon className="h-4 w-4" />{action.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-emerald-200 bg-white p-3 shadow-lg">
                  <div className="relative h-64 sm:h-76 w-full overflow-hidden rounded-2xl">
                    {safeSiteImageUrl(hero.image.url) && <Image src={safeSiteImageUrl(hero.image.url)} alt={hero.image.alt} fill priority unoptimized className="object-cover object-bottom" />}
                    <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 backdrop-blur-xs border border-emerald-100 p-3.5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold text-[#0b6e3b]">{hero.imageAddress}</div>
                        <div className="text-sm font-black text-slate-900">{hero.imageLabel}</div>
                      </div>
                      <a href={safeSiteHref(hero.whatsappHref, "/contact")} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#0b6e3b] px-4 py-2 text-xs font-bold text-white hover:bg-[#08522a] shrink-0">
                        {hero.whatsappLabel}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {pillars.map((item, index) => {
              const Icon = pillarIcons[index % pillarIcons.length];
              return (
                <div key={`${item.title}-${index}`} className="rounded-2xl border border-emerald-200 bg-white p-3 sm:p-5 shadow-xs space-y-2 sm:space-y-2.5 min-w-0">
                  <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-emerald-50 border border-emerald-200 text-[#0b6e3b]">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <h2 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">{item.title}</h2>
                  <p className="text-[13px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-5 sm:px-8 text-white shadow-md">
            <div className="grid gap-5 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-400 text-[#083d20]">
                  <Award className="h-7 w-7" />
                </div>
                <div className="whitespace-pre-line text-lg sm:text-xl font-extrabold leading-tight">{highlights.heading}</div>
              </div>
              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-5 gap-3 sm:divide-x sm:divide-white/20 text-center">
                {highlights.items.map((item, index) => {
                  const Icon = highlightIcons[index % highlightIcons.length];
                  return (
                    <div key={`${item.label}-${index}`} className={`flex flex-col items-center justify-center rounded-xl bg-white/10 px-3 py-3 sm:rounded-none sm:bg-transparent sm:px-2 sm:py-0 ${index === 4 ? "col-span-2 sm:col-span-1" : ""}`}>
                      <Icon className="h-6 w-6 text-amber-300" />
                      <div className="mt-1.5 text-sm sm:text-xs font-bold whitespace-pre-line leading-tight">{item.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-emerald-200" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0c2d1b] text-center">{eligibility.heading}</h2>
            <div className="h-px flex-1 bg-emerald-200" />
          </div>
          <div className="grid gap-5 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-4 flex flex-col gap-4">
              {eligibility.images.map((image, index) => (
                <div key={`${image.url}-${index}`} className={`relative rounded-2xl overflow-hidden border border-emerald-200 bg-white shadow-xs ${index === 0 ? "flex-1 min-h-[190px]" : "h-44"}`}>
                  {safeSiteImageUrl(image.url) && <Image src={safeSiteImageUrl(image.url)} alt={image.alt} fill unoptimized className="object-cover" />}
                </div>
              ))}
            </div>
            <div className="lg:col-span-4 rounded-3xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-[#0b6e3b]"><Users className="h-5 w-5" /></div>
                  <h3 className="text-lg font-black text-[#0c2d1b]">{eligibility.applicantHeading}</h3>
                </div>
                <ul className="space-y-3 text-sm font-semibold text-slate-700">
                  {eligibility.applicants.map((item, index) => (
                    <li key={`${item}-${index}`} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" /><span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-5">
                <Link href={safeSiteHref(eligibility.applicantAction.href, "/process#documents")} className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2 text-sm font-bold text-[#084c27] hover:bg-emerald-100">
                  {eligibility.applicantAction.label}
                </Link>
              </div>
            </div>
            <div className="lg:col-span-4 rounded-3xl border border-emerald-200 bg-gradient-to-br from-[#eff7f1] to-[#fef9e7] p-6 sm:p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-emerald-200 text-[#0b6e3b]"><FileCheck2 className="h-5 w-5" /></div>
                  <h3 className="text-lg font-black text-[#0c2d1b]">{eligibility.benefitsHeading}</h3>
                </div>
                <ul className="space-y-3 text-sm font-semibold text-slate-700">
                  {eligibility.benefits.map((item, index) => (
                    <li key={`${item}-${index}`} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#0b6e3b] shrink-0 mt-1" /><span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-5">
                <Link href={safeSiteHref(eligibility.benefitsAction.href, "/testimonials")} className="inline-flex items-center rounded-full bg-[#0b6e3b] px-5 py-2 text-sm font-bold text-white hover:bg-[#08522a]">
                  {eligibility.benefitsAction.label}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-[#074d28] via-[#0c6c39] to-[#08512a] p-6 sm:px-9 sm:py-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black">{bottomCta.heading}</h2>
              <p className="text-sm text-emerald-100 mt-1">{bottomCta.description}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a href={safeSiteHref(bottomCta.whatsappHref, "/contact")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-[#084c27] hover:bg-emerald-50 transition">
                <WhatsAppIcon className="h-4 w-4 text-[#0b6e3b]" />{bottomCta.whatsappLabel}
              </a>
              <a href={safeSiteHref(bottomCta.phoneHref, "/contact")} className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition">
                <Phone className="h-4 w-4" />{bottomCta.phoneLabel}
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
