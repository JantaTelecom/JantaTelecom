"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Menu, Phone, PhoneCall, X } from "lucide-react";
import { JANTA_CONTACT } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JantaLogo } from "./JantaLogo";

const NAV_ITEMS = [
  { href: "/services", label: "Services" },
  { href: "/process", label: "Process" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const PAN_MENU_ITEMS = [
  { href: "/apply/pan?type=NEW_PAN", label: "Apply New PAN Card" },
  { href: "/apply/pan?type=PAN_CORRECTION", label: "PAN Correction / Update" },
  { href: "/apply/nikah-nama", label: "Nikah Nama (QR Verified)" },
  { href: "/services", label: "All 14 Digital Services" },
];

const ACTIVE_PILL_CLASS =
  "bg-[var(--jt-green)] text-white font-bold shadow-xs";
const IDLE_PILL_CLASS =
  "text-slate-700 hover:bg-emerald-50 hover:text-[var(--jt-green)]";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panDropdownOpen, setPanDropdownOpen] = useState(false);

  const closeMobileAfterTap = () => {
    window.setTimeout(() => {
      setMobileOpen(false);
    }, 120);
  };

  const isPanRoute = pathname.startsWith("/apply");

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/90 bg-white/95 backdrop-blur-md shadow-2xs">
      <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="min-w-0 w-full pr-14 lg:w-auto lg:flex-initial lg:shrink-0 lg:pr-0">
          <JantaLogo compact />
        </Link>

        {/* Single-Line Navigation redirecting to dedicated pages */}
        <nav className="hidden lg:flex items-center gap-0.5 text-[14px] font-semibold whitespace-nowrap">
          <Link
            href="/"
            className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
              pathname === "/" ? ACTIVE_PILL_CLASS : IDLE_PILL_CLASS
            }`}
          >
            Home
          </Link>

          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  isActive ? ACTIVE_PILL_CLASS : IDLE_PILL_CLASS
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* PAN Portal redirects to /apply/pan on click and shows submenu on hover */}
          <div
            className="relative"
            onMouseEnter={() => setPanDropdownOpen(true)}
            onMouseLeave={() => setPanDropdownOpen(false)}
          >
            <Link
              href="/apply/pan"
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                isPanRoute
                  ? ACTIVE_PILL_CLASS
                  : "text-[#0b6e3b] hover:bg-emerald-50"
              }`}
            >
              <span>PAN Portal</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </Link>

            {panDropdownOpen && (
              <div className="absolute right-0 top-full pt-1.5 w-56 z-50">
                <div className="rounded-2xl border border-emerald-200 bg-white p-1.5 shadow-lg">
                  {PAN_MENU_ITEMS.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setPanDropdownOpen(false)}
                  className="block rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-[var(--jt-green)] whitespace-nowrap"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right call and WhatsApp actions */}
        <div className="hidden lg:flex items-center shrink-0">
          <a
            href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--jt-green)] px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[var(--jt-green-dark)] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={`tel:${JANTA_CONTACT.phones[0]}`}
            className="ml-2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--jt-line)] bg-white text-[var(--jt-green-dark)] transition-colors hover:bg-[var(--jt-mint)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--jt-green)]"
            aria-label={`Call Janta Telecom at ${JANTA_CONTACT.phones[0]}`}
          >
            <PhoneCall className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="fixed right-3 top-2 z-50 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-emerald-200 bg-white p-2 text-emerald-800 shadow-sm hover:bg-emerald-50 shrink-0 lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-emerald-100 bg-white px-4 py-3.5 space-y-2.5 max-h-[calc(100vh-64px)] overflow-y-auto shadow-lg">
          <Link
            href="/"
            onClick={closeMobileAfterTap}
            className={`block px-3.5 py-2.5 rounded-full text-sm font-bold text-center ${
              pathname === "/"
                ? ACTIVE_PILL_CLASS
                : "bg-emerald-50 text-[#084c27]"
            }`}
          >
            Home
          </Link>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileAfterTap}
                  className={`px-3 py-2 rounded-full text-sm sm:text-xs font-semibold text-center ${
                    isActive
                      ? ACTIVE_PILL_CLASS
                      : "text-slate-700 bg-slate-50 hover:bg-emerald-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-emerald-100">
            {PAN_MENU_ITEMS.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                onClick={closeMobileAfterTap}
                className="flex min-h-11 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5 text-sm sm:text-xs font-bold text-[#084c27] text-center hover:bg-emerald-100 active:scale-[0.98] transition-colors"
              >
                {sub.label}
              </Link>
            ))}
          </div>
          <a
            href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--jt-green)] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--jt-green-dark)]"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            WhatsApp
          </a>
          <a
            href={`tel:${JANTA_CONTACT.phones[0]}`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--jt-line)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--jt-green-dark)] transition-colors hover:bg-[var(--jt-mint)]"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            Call {JANTA_CONTACT.phones[0]}
          </a>
        </div>
      )}
    </header>
  );
}
