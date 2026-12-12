import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Car,
  CheckCircle2,
  FileText,
  HeartPulse,
  Landmark,
  ShieldCheck,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ServiceCardData } from "@/lib/service-catalog";

const ICONS: Record<string, LucideIcon> = {
  vote: Landmark,
  car: Car,
  users: Users,
  health: HeartPulse,
  shield: ShieldCheck,
  badge: BadgeCheck,
  business: Briefcase,
  store: Store,
  food: CheckCircle2,
  document: FileText,
  marriage: CheckCircle2,
};

export function ServiceCard({ service }: { service: ServiceCardData }) {
  const Icon = ICONS[service.icon] || FileText;
  const applyHref = `/apply/${service.slug}`;

  return (
    <article className="service-card group flex min-h-[258px] flex-col rounded-[1.35rem] border border-[var(--jt-line)] bg-white p-5 shadow-[0_16px_45px_rgba(18,66,43,0.07)] transition duration-300 hover:-translate-y-1 hover:border-[var(--jt-green)] hover:shadow-[0_22px_55px_rgba(18,66,43,0.14)]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--jt-mint)] text-[var(--jt-green)] transition duration-300 group-hover:bg-[var(--jt-green)] group-hover:text-white">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
        {service.featured && (
          <span className="rounded-full bg-[var(--jt-cream)] px-2.5 py-1 text-[11px] font-bold text-[var(--jt-ink)]">
            Popular
          </span>
        )}
      </div>

      <div className="mt-5 flex-1">
        <p className="text-xs font-bold text-[var(--jt-green)]">{service.category}</p>
        <h3 className="mt-1.5 text-lg font-black leading-tight text-[var(--jt-ink)]">
          {service.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-[var(--jt-muted)]">{service.description}</p>
      </div>

      <div className="mt-5 border-t border-[var(--jt-line-soft)] pt-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-[var(--jt-muted)]">Service fee</p>
            <p className="mt-0.5 text-base font-black leading-tight text-[var(--jt-green-dark)]">
              {service.priceLabel}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/services/${service.slug}`}
              className="inline-flex min-h-11 items-center justify-center rounded-full px-3 text-xs font-bold text-[var(--jt-green-dark)] underline decoration-[var(--jt-line)] underline-offset-4 transition hover:decoration-[var(--jt-green)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]"
            >
              Details
            </Link>
            <Link
              href={applyHref}
              className="inline-flex min-h-11 items-center gap-1 rounded-full bg-[var(--jt-green)] px-4 text-xs font-bold text-white transition hover:bg-[var(--jt-green-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]"
            >
              Apply
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

