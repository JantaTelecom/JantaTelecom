"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { JANTA_CONTACT } from "@/lib/constants";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [service, setService] = useState("Marriage Certificate");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = [
      `Hello *${JANTA_CONTACT.brandName}*,`,
      `Name: ${name.trim() || "Customer"}`,
      mobile.trim() ? `Mobile: ${mobile.trim()}` : null,
      `Service Needed: ${service}`,
      message.trim() ? `Message: ${message.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const waUrl = `https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
      text
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Your Full Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Amit Sharma"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Mobile Number (10 Digits) *
          </label>
          <input
            type="tel"
            required
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 9876543210"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm focus:border-[#0b6e3b] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          Select Service
        </label>
        <select
          value={service}
          onChange={(e) => setService(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#0b6e3b] focus:outline-none"
        >
          <option value="Marriage Certificate">Marriage Certificate</option>
          <option value="New PAN Card">New PAN Card (Form 49A)</option>
          <option value="PAN Correction / Update">PAN Correction / Update (CSF)</option>
          <option value="PAN Reprint / Minor / Entity">
            PAN Reprint / Minor / Company PAN
          </option>
          <option value="Document Verification / Other">
            Document Verification &amp; Other Services
          </option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">
          How Can We Help You?
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your query (e.g. Marriage year 2019, need document check or PAN correction help)..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
        />
      </div>

      {submitted && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#084c27]">
          <CheckCircle2 className="h-4 w-4 text-[#0b6e3b] shrink-0" />
          <span>
            WhatsApp inquiry prepared! Complete sending the pre-filled message in
            WhatsApp.
          </span>
        </div>
      )}

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-sm hover:brightness-110 transition cursor-pointer"
      >
        <WhatsAppIcon className="h-4 w-4" />
        Send Inquiry on WhatsApp
      </button>
    </form>
  );
}
