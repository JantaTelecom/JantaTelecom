"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import type { ClientTestimonial } from "@/lib/testimonials";

export function TestimonialsCarousel({ reviews }: { reviews?: ClientTestimonial[] }) {
  const testimonials = reviews ?? [];
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = (index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const child = el.children[index] as HTMLElement | undefined;
    if (!child) return;
    el.scrollTo({ left: child.offsetLeft, behavior: "smooth" });
    setActiveIndex(index);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (pausedRef.current) return;
      const el = trackRef.current;
      if (!el || el.children.length === 0) return;

      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 12;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
        setActiveIndex(0);
        return;
      }

      const firstCard = el.children[0] as HTMLElement;
      const step = firstCard.offsetWidth + 16;
      const nextLeft = el.scrollLeft + step;
      el.scrollTo({ left: nextLeft, behavior: "smooth" });
      const nextIdx = Math.min(
        testimonials.length - 1,
        Math.round(nextLeft / Math.max(1, step))
      );
      setActiveIndex(nextIdx);
    }, 3000);

    return () => {
      window.clearInterval(timer);
      if (resumeTimerRef.current) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, [testimonials.length]);

  const handleTouchPause = () => {
    pausedRef.current = true;
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
    }
  };

  const handleTouchResume = () => {
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      pausedRef.current = false;
    }, 3500);
  };

  const handleScrollSync = () => {
    const el = trackRef.current;
    if (!el || el.children.length === 0) return;
    const firstCard = el.children[0] as HTMLElement;
    const step = firstCard.offsetWidth + 16;
    const idx = Math.min(
      testimonials.length - 1,
      Math.max(0, Math.round(el.scrollLeft / Math.max(1, step)))
    );
    setActiveIndex(idx);
  };

  return (
    <div
      className="space-y-4"
      onMouseEnter={handleTouchPause}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onTouchStart={handleTouchPause}
      onTouchEnd={handleTouchResume}
    >
      {testimonials.length === 0 && (
        <p className="rounded-2xl border border-emerald-100 bg-white px-5 py-8 text-center text-sm font-semibold text-slate-500">
          No featured customer reviews are available yet.
        </p>
      )}
      <div
        ref={trackRef}
        onScroll={handleScrollSync}
        className="relative flex flex-nowrap gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {testimonials.map((t) => (
          <article
            key={t.name}
            className="w-[84%] sm:w-[48%] lg:w-[32%] shrink-0 snap-start rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs flex flex-col justify-between space-y-3"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-xs font-black text-[#084c27] border border-emerald-200">
                    {t.imageUrl ? <Image src={t.imageUrl} alt="" fill sizes="44px" unoptimized className="object-cover" /> : t.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm text-slate-900 truncate">
                      {t.name}
                    </div>
                    <div className="text-xs font-medium text-slate-500 truncate">
                      {t.area}
                    </div>
                  </div>
                </div>
                <div className="flex text-amber-400 shrink-0">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={"h-3.5 w-3.5 " + (s <= (t.rating || 5) ? "fill-current" : "text-amber-100")} />
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <span className="text-2xl font-serif font-black text-[#0b6e3b] leading-none">
                  &ldquo;
                </span>
                <p className="text-[15px] sm:text-sm text-slate-700 leading-relaxed">
                  {t.quote}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-emerald-100 flex items-center justify-between gap-2 text-xs">
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-bold text-[#084c27] truncate">
                {t.service}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 shrink-0">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Dot indicators (no arrows) */}
      {testimonials.length > 1 && <div className="flex items-center justify-center gap-1.5">
        {testimonials.map((t, idx) => (
          <button
            key={t.name}
            type="button"
            aria-label={`View testimonial ${idx + 1} by ${t.name}`}
            onClick={() => scrollToIndex(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              activeIndex === idx
                ? "w-6 bg-[#0b6e3b]"
                : "w-2 bg-emerald-200 hover:bg-emerald-300"
            }`}
          />
        ))}
      </div>}
    </div>
  );
}
