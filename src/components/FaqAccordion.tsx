"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    q: "How much time does it take to get a Marriage Certificate?",
    a: "Once all required documents from husband, wife, and 4 witnesses are verified, standard Maharashtra Marriage Certificate registration is completed smoothly within a few working days depending on registrar slot availability.",
  },
  {
    q: "What documents are required for Marriage Certificate?",
    a: "Husband & Wife need Aadhaar Card, PAN Card, and School Leaving Certificate (or Birth Certificate/Passport), plus Aadhaar Card copies of 4 witnesses, along with Nikah Nama / Marriage Proof and Wedding Card.",
  },
  {
    q: "Do both husband and wife need to be present?",
    a: "Yes, both husband and wife along with the required witnesses appear for biometric verification and signing at the Sub-Registrar office on the scheduled appointment date. Janta Telecom guides you end-to-end.",
  },
  {
    q: "Can you help with the complete registration process?",
    a: "Yes! From pre-checking your documents at our Wadala office to form preparation, appointment booking, and final certificate collection—plus online New PAN & PAN Correction filing—we handle complete guidance.",
  },
];

export function FaqAccordion({
  items = DEFAULT_FAQS,
  defaultOpen = null,
}: {
  items?: FaqItem[];
  defaultOpen?: number | null;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(defaultOpen);

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className="rounded-xl border border-emerald-200/80 bg-gradient-to-r from-[#eff7f1] to-[#f8fbf9] overflow-hidden shadow-2xs"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left font-bold text-[#143322] hover:bg-emerald-100/40 transition cursor-pointer"
            >
              <span className="text-xs sm:text-sm">{item.q}</span>
              <span className="ml-3 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white border border-emerald-200 text-[#0b6e3b]">
                {isOpen ? (
                  <Minus className="h-3.5 w-3.5" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-emerald-200/60 bg-white px-4 py-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
