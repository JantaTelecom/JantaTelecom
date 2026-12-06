import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { JANTA_CONTACT } from "@/lib/constants";
import { JantaLogo } from "./JantaLogo";

export function Footer() {
  return (
    <footer id="contact" className="mt-auto bg-white border-t border-emerald-100">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12 items-start lg:items-center text-sm sm:text-base">
          <div className="sm:col-span-2 lg:col-span-4 min-w-0">
            <JantaLogo large />
          </div>

          <div className="lg:col-span-3 min-w-0 flex items-start gap-2.5 text-slate-700">
            <MapPin className="h-5 w-5 text-[#0b6e3b] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-extrabold text-[#083d20] text-sm sm:text-base">
                Our Office
              </div>
              <div className="text-sm leading-relaxed text-slate-600 mt-0.5">
                {JANTA_CONTACT.address}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 min-w-0 flex items-start gap-2.5 text-slate-800 font-bold text-sm">
            <Phone className="h-5 w-5 text-[#0b6e3b] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div>
                <a href={`tel:${JANTA_CONTACT.phones[0]}`} className="hover:text-[#0b6e3b]">
                  {JANTA_CONTACT.phones[0]}
                </a>{" "}
                /
              </div>
              <div>
                <a href={`tel:${JANTA_CONTACT.phones[1]}`} className="hover:text-[#0b6e3b]">
                  {JANTA_CONTACT.phones[1]}
                </a>
              </div>
              <div className="text-xs font-semibold text-[#0b6e3b]">
                <a href={`tel:${JANTA_CONTACT.supportPhone}`} className="hover:underline">
                  {JANTA_CONTACT.supportPhone} (Support)
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex items-center gap-2.5 text-slate-800 font-semibold text-sm sm:text-base">
            <Mail className="h-5 w-5 text-[#0b6e3b] shrink-0" />
            <a
              href={`mailto:${JANTA_CONTACT.email}`}
              className="hover:text-[#0b6e3b] break-all sm:break-normal"
            >
              {JANTA_CONTACT.email}
            </a>
          </div>
        </div>
      </div>

      {/* Green Mumbai Skyline Silhouette Banner */}
      <div className="bg-gradient-to-b from-white to-[#edf7f0]">
        <svg
          viewBox="0 0 1200 56"
          className="w-full h-11 text-[#15803d]/65 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M0,56 L0,40 L25,40 L25,24 L42,24 L42,40 L65,40 L65,16 L88,16 L88,40 L118,40 L118,28 L135,28 L135,40 L165,40 L165,18 L185,18 L185,40 L225,40 L225,22 L245,10 L265,22 L265,40 L315,40 L315,25 L345,25 L345,40 L390,40 L390,12 L418,12 L418,40 L470,40 L495,20 L520,40 L555,40 L555,10 L585,10 L585,40 L635,40 L635,24 L670,24 L670,40 L715,40 L735,14 L755,14 L775,40 L835,40 L835,20 L875,20 L875,40 L925,40 L925,12 L955,12 L955,40 L1005,40 L1005,26 L1045,26 L1045,40 L1090,40 L1090,15 L1125,15 L1125,40 L1165,40 L1165,26 L1200,26 L1200,56 Z"
          />
        </svg>
      </div>

      <div className="bg-[#08522a] text-emerald-100">
        <div className="mx-auto w-full max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm">
          <span>© 2026 {JANTA_CONTACT.brandName}. All Rights Reserved.</span>
          <div className="flex items-center gap-3">
            <Link href="/apply/pan" className="hover:text-white">
              Online PAN Portal
            </Link>
            <span>|</span>
            <Link href="/track" className="hover:text-white">
              Track Order
            </Link>
            <span>|</span>
            <Link href="/customer" className="hover:text-white">
              Customer Login
            </Link>
            <span>|</span>
            <Link href="/admin" className="hover:text-white">
              Admin
            </Link>
          </div>
          <span className="text-emerald-200">
            Serving Mumbai with Trust • Wadala East
          </span>
        </div>
      </div>
    </footer>
  );
}
