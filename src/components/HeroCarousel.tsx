"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileCheck2, Headphones, Phone, ShieldCheck } from "lucide-react";
import { JANTA_CONTACT } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useEffect, useRef, useState } from "react";

export interface HeroSlide {
  id?: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  image_url: string;
  alt_text: string;
  cta_label: string;
  cta_href: string;
  brand_line: string;
  feature_labels: string[];
  whatsapp_label: string;
  call_label: string;
}

const DEFAULT_SLIDE: HeroSlide = {
  eyebrow: "Official documentation services",
  brand_line: "Janta Telecom · Wadala, Mumbai",
  title: "Every document.\nOne trusted desk.",
  subtitle: "Complete documentation and government service assistance for identity, welfare, licences, business registrations and civil documents.",
  image_url: "/images/Verified Documents Workspace.png",
  alt_text: "Verified documents arranged on a workspace",
  cta_label: "Explore services",
  cta_href: "#services",
  feature_labels: ["Guided applications", "Clear document lists", "Local support"],
  whatsapp_label: "WhatsApp us",
  call_label: "Call now",
};

const FEATURE_ICONS = [ShieldCheck, FileCheck2, Headphones];

function isInternalHref(href: string): boolean {
  return href.startsWith("/") || href.startsWith("#");
}

export function HeroCarousel({ banners }: { banners: HeroSlide[] }) {
  const slides = banners.length > 0 ? banners : [DEFAULT_SLIDE];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeIndex = selectedIndex % slides.length;
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const timer = window.setInterval(() => {
      setSelectedIndex((current) => (current + 1) % slides.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[activeIndex] || slides[0];
  const featureLabels = current.feature_labels.length > 0 ? current.feature_labels : DEFAULT_SLIDE.feature_labels;
  const previous = () => setSelectedIndex((index) => (index - 1 + slides.length) % slides.length);
  const next = () => setSelectedIndex((index) => (index + 1) % slides.length);

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartX.current;
    const end = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (start === null || end === undefined || Math.abs(end - start) < 40 || slides.length < 2) return;
    if (end < start) next();
    else previous();
  }

  return (
    <section
      className="relative isolate overflow-hidden border-b border-[var(--jt-line)] bg-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="Janta Telecom hero banners"
    >
      <div className="relative h-[235px] sm:absolute sm:inset-0 sm:h-auto">
        <Image
          key={current.id || current.image_url}
          src={current.image_url}
          alt={current.alt_text}
          fill
          priority={activeIndex === 0}
          sizes="100vw"
          unoptimized={Boolean(current.image_url && !current.image_url.startsWith("/"))}
          className="object-cover object-[70%_center] transition-opacity duration-500 sm:object-[85%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent sm:hidden" />
        <div className="absolute inset-0 hidden sm:block bg-[linear-gradient(90deg,rgba(255,255,255,0.98)_0%,rgba(255,255,255,0.94)_34%,rgba(255,255,255,0.64)_54%,rgba(255,255,255,0.05)_84%)]" />
      </div>

      <div className="relative mx-auto flex min-h-0 w-full max-w-7xl items-center px-4 py-10 sm:min-h-[610px] sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="jt-reveal min-w-0 w-full max-w-2xl">
          <p className="inline-flex rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--jt-green-dark)] shadow-sm backdrop-blur-sm sm:text-sm sm:tracking-normal">
            {current.eyebrow || DEFAULT_SLIDE.eyebrow}
          </p>
          <p className="mt-5 text-sm font-bold text-[var(--jt-green)]">{current.brand_line || DEFAULT_SLIDE.brand_line}</p>
          <h1 className="mt-4 max-w-xl text-4xl font-black leading-[0.98] tracking-[-0.035em] text-[var(--jt-ink)] sm:text-6xl">
            {(current.title || DEFAULT_SLIDE.title).split("\n").map((line, index) => (
              <span key={line + index} className="block">{line}</span>
            ))}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[var(--jt-muted)] sm:text-lg">
            {current.subtitle || DEFAULT_SLIDE.subtitle}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {isInternalHref(current.cta_href) ? (
              <Link href={current.cta_href || "#services"} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:w-auto">
                {current.cta_label || DEFAULT_SLIDE.cta_label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <a href={current.cta_href} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-6 text-sm font-bold text-white transition-colors hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:w-auto">
                {current.cta_label || DEFAULT_SLIDE.cta_label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a href={"https://wa.me/" + JANTA_CONTACT.primaryWhatsapp + "?text=" + encodeURIComponent("Hello Janta Telecom, I need help with a documentation service.")} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-5 text-sm font-bold text-[var(--jt-green-dark)] shadow-sm backdrop-blur-sm transition-colors hover:border-[var(--jt-green)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:w-auto">
              <WhatsAppIcon className="h-4 w-4" />
              {current.whatsapp_label || DEFAULT_SLIDE.whatsapp_label}
            </a>
            <a href={"tel:" + JANTA_CONTACT.phones[0]} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white/75 px-5 text-sm font-bold text-[var(--jt-green-dark)] shadow-sm backdrop-blur-sm transition-colors hover:border-[var(--jt-green)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)] sm:w-auto">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {current.call_label || DEFAULT_SLIDE.call_label}
            </a>
          </div>
          <div className="mt-9 grid max-w-xl grid-cols-1 gap-3 border-t border-[var(--jt-line-soft)] pt-5 sm:grid-cols-3">
            {featureLabels.slice(0, 3).map((label, index) => {
              const Icon = FEATURE_ICONS[index] || ShieldCheck;
              return (
                <div key={label + index} className="flex items-center gap-2 text-sm font-semibold text-[var(--jt-muted)]">
                  <Icon className="h-4 w-4 text-[var(--jt-green)]" aria-hidden="true" />
                  {label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-5 right-4 flex items-center gap-2 sm:bottom-7 sm:right-8">
          <button type="button" onClick={previous} aria-label="Previous hero banner" className="grid h-10 w-10 place-items-center rounded-full border border-[var(--jt-line)] bg-white/90 text-[var(--jt-green-dark)] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--jt-line)] bg-white/90 px-3 py-2 shadow-sm">
            {slides.map((slide, index) => (
              <button key={slide.id || slide.image_url + index} type="button" aria-label={"Show hero banner " + (index + 1)} aria-current={activeIndex === index ? "true" : undefined} onClick={() => setSelectedIndex(index)} className={"h-2 rounded-full transition-all " + (activeIndex === index ? "w-6 bg-[var(--jt-green)]" : "w-2 bg-emerald-200 hover:bg-emerald-300")} />
            ))}
          </div>
          <button type="button" onClick={next} aria-label="Next hero banner" className="grid h-10 w-10 place-items-center rounded-full border border-[var(--jt-line)] bg-white/90 text-[var(--jt-green-dark)] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
