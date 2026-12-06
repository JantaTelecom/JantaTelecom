"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { JANTA_CONTACT } from "@/lib/constants";
import { JantaLogo } from "./JantaLogo";

const NAV_ITEMS = [
  { href: "/services", label: "Services" },
  { href: "/process", label: "Process" },
  { href: "/documents", label: "Documents" },
  { href: "/about", label: "About" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

const PAN_MENU_ITEMS = [
  { href: "/apply/pan?type=NEW_PAN", label: "Apply New PAN Card" },
  { href: "/apply/pan?type=PAN_CORRECTION", label: "PAN Correction / Update" },
  { href: "/services/nikah-nama", label: "Nikah Nama (QR Verified)" },
  { href: "/services", label: "All 14 Digital Services" },
  { href: "/track", label: "Track Order Status" },
  { href: "/customer", label: "Customer Login & PDF Download" },
  { href: "/admin", label: "Common Admin Panel" },
];

const ACTIVE_PILL_CLASS =
  "bg-gradient-to-r from-[#128749] to-[#08522a] text-white font-bold shadow-xs";
const IDLE_PILL_CLASS =
  "text-slate-700 hover:bg-emerald-50 hover:text-[#0b6e3b]";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panDropdownOpen, setPanDropdownOpen] = useState(false);

  const isPanRoute =
    pathname.startsWith("/apply") ||
    pathname.startsWith("/track") ||
    pathname.startsWith("/customer") ||
    pathname.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <JantaLogo />
        </Link>

        {/* Single-Line Navigation redirecting to dedicated pages */}
        <nav className="hidden lg:flex items-center gap-0.5 text-[14px] font-semibold whitespace-nowrap">
          <Link
            href="/"
            className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all ${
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
                className={`px-2.5 py-1.5 rounded-full whitespace-nowrap transition-all ${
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
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full whitespace-nowrap transition-all ${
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
                      className="block rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-[#0b6e3b] whitespace-nowrap"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Call / WhatsApp Pill */}
        <div className="hidden lg:flex items-center shrink-0">
          <a
            href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-5 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 transition whitespace-nowrap"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/80">
              <Phone className="h-2.5 w-2.5" />
            </span>
            Call / WhatsApp
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden inline-flex items-center justify-center rounded-lg border border-emerald-200 p-2 text-emerald-800 hover:bg-emerald-50"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-emerald-100 bg-white px-4 py-3 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className={`block px-3.5 py-2 rounded-full text-sm font-bold text-center ${
              pathname === "/"
                ? ACTIVE_PILL_CLASS
                : "bg-emerald-50 text-[#084c27]"
            }`}
          >
            Home
          </Link>
          <div className="grid grid-cols-2 gap-1.5">
            {PAN_MENU_ITEMS.map((sub) => (
              <Link
                key={sub.href}
                href={sub.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-[#084c27] text-center"
              >
                {sub.label}
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1 pt-1 border-t border-emerald-100">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-2 py-1.5 rounded-full text-xs font-semibold text-center ${
                    isActive
                      ? ACTIVE_PILL_CLASS
                      : "text-slate-600 hover:bg-emerald-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <a
            href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-4 py-2 text-xs font-bold text-white"
          >
            <Phone className="h-3.5 w-3.5" />
            Call / WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}
