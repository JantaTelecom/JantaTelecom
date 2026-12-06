"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ChevronDown,
  LogOut,
  Menu,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { JANTA_CONTACT } from "@/lib/constants";
import { JantaLogo } from "./JantaLogo";

interface NavCustomer {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
}

interface NavAdmin {
  email: string;
  name?: string;
  role: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "JT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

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
  { href: "/apply/nikah-nama", label: "Nikah Nama (QR Verified)" },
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
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panDropdownOpen, setPanDropdownOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [customer, setCustomer] = useState<NavCustomer | null>(null);
  const [adminUser, setAdminUser] = useState<NavAdmin | null>(null);

  const syncAuth = useCallback(async () => {
    try {
      const [custRes, admRes] = await Promise.all([
        fetch("/api/auth/customer", { cache: "no-store" }),
        fetch("/api/auth/admin", { cache: "no-store" }),
      ]);
      if (custRes.ok) {
        const custData = (await custRes.json()) as { customer: NavCustomer | null };
        setCustomer(custData.customer);
      }
      if (admRes.ok) {
        const admData = (await admRes.json()) as { admin: NavAdmin | null };
        setAdminUser(admData.admin);
      }
    } catch {
      // Keep navbar resilient if network request fails
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void syncAuth();
    }, 0);
    const onAuthChanged = () => {
      void syncAuth();
    };
    window.addEventListener("jt-auth-changed", onAuthChanged);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("jt-auth-changed", onAuthChanged);
    };
  }, [pathname, syncAuth]);

  const handleCustomerLogout = async () => {
    await fetch("/api/auth/customer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setCustomer(null);
    setProfileOpen(false);
    setMobileOpen(false);
    window.dispatchEvent(new Event("jt-auth-changed"));
    window.dispatchEvent(new Event("jt-navbar-logout"));
    router.refresh();
  };

  const handleAdminLogout = async () => {
    await fetch("/api/auth/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAdminUser(null);
    setProfileOpen(false);
    setMobileOpen(false);
    window.dispatchEvent(new Event("jt-auth-changed"));
    window.dispatchEvent(new Event("jt-navbar-logout"));
    router.refresh();
  };

  const closeMobileAfterTap = () => {
    window.setTimeout(() => {
      setMobileOpen(false);
    }, 120);
  };

  const isPanRoute =
    pathname.startsWith("/apply") ||
    pathname.startsWith("/track") ||
    pathname.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-100/90 bg-white/95 backdrop-blur-md shadow-2xs">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-8 py-2.5">
        <Link href="/" className="min-w-0 flex-1 lg:flex-initial lg:shrink-0">
          <JantaLogo compact />
        </Link>

        {/* Single-Line Navigation redirecting to dedicated pages */}
        <nav className="hidden lg:flex items-center gap-0.5 text-[13px] xl:text-[14px] font-semibold whitespace-nowrap">
          <Link
            href="/"
            className={`px-2.5 xl:px-3.5 py-1.5 rounded-full whitespace-nowrap transition-all ${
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
                className={`px-2 xl:px-2.5 py-1.5 rounded-full whitespace-nowrap transition-all ${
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
              className={`inline-flex items-center gap-1 px-2.5 xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all ${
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

        {/* Right Profile / Sign In + Call / WhatsApp Pills */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {customer ? (
            <div
              className="relative"
              onMouseEnter={() => setProfileOpen(true)}
              onMouseLeave={() => setProfileOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full border pl-1.5 pr-3 py-1 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  pathname === "/customer"
                    ? "border-[#08522a] bg-[#0b6e3b] text-white shadow-xs"
                    : "border-emerald-300 bg-emerald-50 text-[#084c27] hover:bg-emerald-100"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black ${
                    pathname === "/customer"
                      ? "bg-white text-[#084c27]"
                      : "bg-[#0b6e3b] text-white"
                  }`}
                >
                  {getInitials(customer.fullName)}
                </span>
                <span className="max-w-[90px] truncate">
                  {customer.fullName.split(" ")[0]}
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full pt-1.5 w-60 z-50">
                  <div className="rounded-2xl border border-emerald-200 bg-white p-2 shadow-lg space-y-1">
                    <div className="px-3 py-2 border-b border-emerald-100">
                      <div className="text-xs font-black text-slate-900 truncate">
                        {customer.fullName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        +91 {customer.mobile}
                      </div>
                    </div>
                    <Link
                      href="/customer"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-[#0b6e3b]"
                    >
                      <User className="h-3.5 w-3.5 text-[#0b6e3b]" />
                      My Profile &amp; PDFs
                    </Link>
                    <Link
                      href="/track"
                      onClick={() => setProfileOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-[#0b6e3b]"
                    >
                      Track Order Status
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleCustomerLogout()}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : adminUser ? (
            <div
              className="relative"
              onMouseEnter={() => setProfileOpen(true)}
              onMouseLeave={() => setProfileOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  pathname.startsWith("/admin")
                    ? "border-[#08522a] bg-[#0b6e3b] text-white shadow-xs"
                    : "border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span className="max-w-[90px] truncate">
                  {adminUser.name || "Admin"}
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full pt-1.5 w-56 z-50">
                  <div className="rounded-2xl border border-emerald-200 bg-white p-2 shadow-lg space-y-1">
                    <div className="px-3 py-2 border-b border-emerald-100">
                      <div className="text-xs font-black text-slate-900 truncate">
                        {adminUser.name || "Janta Telecom Admin"}
                      </div>
                      <div className="text-[11px] font-semibold text-amber-800">
                        {adminUser.role}
                      </div>
                    </div>
                    <Link
                      href="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-[#0b6e3b]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#0b6e3b]" />
                      Admin Dashboard
                    </Link>
                    <Link
                      href="/customer"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-[#0b6e3b]"
                    >
                      <User className="h-3.5 w-3.5 text-[#0b6e3b]" />
                      Customer Sign In
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleAdminLogout()}
                      className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/customer"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition whitespace-nowrap ${
                pathname === "/customer"
                  ? "border-[#08522a] bg-[#0b6e3b] text-white shadow-xs"
                  : "border-emerald-300 bg-emerald-50 text-[#084c27] hover:bg-emerald-100"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}
          <a
            href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-4 xl:px-5 py-2 text-xs font-bold text-white shadow-sm hover:brightness-110 transition whitespace-nowrap"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/80">
              <Phone className="h-2.5 w-2.5" />
            </span>
            Call / WhatsApp
          </a>
        </div>

        <div className="lg:hidden flex items-center gap-1.5 shrink-0">
          {customer ? (
            <Link
              href="/customer"
              aria-label={`Profile ${customer.fullName}`}
              className={`inline-flex items-center gap-1.5 rounded-full border p-0.5 sm:pl-1 sm:pr-2.5 sm:py-1 text-xs font-bold transition whitespace-nowrap ${
                pathname === "/customer"
                  ? "border-[#08522a] bg-[#0b6e3b] text-white"
                  : "border-emerald-300 bg-emerald-50 text-[#084c27] hover:bg-emerald-100"
              }`}
            >
              <span
                className={`flex h-7 w-7 sm:h-6 sm:w-6 items-center justify-center rounded-full text-xs font-black ${
                  pathname === "/customer"
                    ? "bg-white text-[#084c27]"
                    : "bg-[#0b6e3b] text-white"
                }`}
              >
                {getInitials(customer.fullName)}
              </span>
              <span className="hidden sm:inline max-w-[72px] truncate">
                {customer.fullName.split(" ")[0]}
              </span>
            </Link>
          ) : adminUser ? (
            <Link
              href="/admin"
              aria-label="Admin Profile"
              className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-bold text-amber-950 whitespace-nowrap"
            >
              <ShieldCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          ) : (
            <Link
              href="/customer"
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-bold transition whitespace-nowrap ${
                pathname === "/customer"
                  ? "border-[#08522a] bg-[#0b6e3b] text-white"
                  : "border-emerald-300 bg-emerald-50 text-[#084c27] hover:bg-emerald-100"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg border border-emerald-200 p-2 text-emerald-800 hover:bg-emerald-50"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-emerald-100 bg-white px-4 py-3.5 space-y-2.5 max-h-[calc(100vh-64px)] overflow-y-auto shadow-lg">
          {customer && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
              <Link
                href="/customer"
                onClick={closeMobileAfterTap}
                className="flex items-center gap-2.5 min-w-0"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0b6e3b] text-xs font-black text-white">
                  {getInitials(customer.fullName)}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-black text-slate-900 truncate">
                    {customer.fullName}
                  </div>
                  <div className="text-xs font-mono text-slate-600">
                    +91 {customer.mobile}
                  </div>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => void handleCustomerLogout()}
                className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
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
                className="flex items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2.5 text-sm sm:text-xs font-bold text-[#084c27] text-center hover:bg-emerald-100 active:scale-[0.98] transition"
              >
                {sub.label}
              </Link>
            ))}
          </div>
          <a
            href={`https://wa.me/${JANTA_CONTACT.primaryWhatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-4 py-2.5 text-sm font-bold text-white"
          >
            <Phone className="h-3.5 w-3.5" />
            Call / WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}
