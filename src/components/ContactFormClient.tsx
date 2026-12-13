"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

interface ContactFormClientProps {
  brandName: string;
  whatsappNumber: string;
  serviceOptions: string[];
  copy: {
    nameLabel: string;
    phoneLabel: string;
    emailLabel: string;
    serviceLabel: string;
    messageLabel: string;
    namePlaceholder: string;
    phonePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    submitLabel: string;
    savingLabel: string;
    successMessage: string;
  };
}

export function ContactFormClient({
  brandName,
  whatsappNumber,
  serviceOptions,
  copy,
}: ContactFormClientProps) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(serviceOptions[0] || "");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitted(false);
    setSaving(true);

    const whatsappWindow = window.open("about:blank", "_blank");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          phone: mobile,
          email,
          serviceInterest: service,
          message,
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Your enquiry could not be saved.");

      const text = [
        `Hello *${brandName}*,`,
        `Name: ${name.trim()}`,
        `Mobile: ${mobile.trim()}`,
        email.trim() ? `Email: ${email.trim()}` : null,
        `Service Needed: ${service}`,
        `Message: ${message.trim()}`,
      ]
        .filter((line): line is string => Boolean(line))
        .join("\n");
      const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
      setWhatsappUrl(url);
      setSubmitted(true);

      if (whatsappWindow) {
        whatsappWindow.opener = null;
        whatsappWindow.location.href = url;
      }
    } catch (caught) {
      whatsappWindow?.close();
      setError(caught instanceof Error ? caught.message : "Your enquiry could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-name" className="mb-1 block text-xs font-bold text-slate-700">
            {copy.nameLabel}
          </label>
          <input
            id="lead-name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={copy.namePlaceholder}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="lead-phone" className="mb-1 block text-xs font-bold text-slate-700">
            {copy.phoneLabel}
          </label>
          <input
            id="lead-phone"
            type="tel"
            required
            minLength={10}
            maxLength={15}
            autoComplete="tel"
            inputMode="numeric"
            value={mobile}
            onChange={(event) => setMobile(event.target.value.replace(/\D/g, "").slice(0, 15))}
            placeholder={copy.phonePlaceholder}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm focus:border-[#0b6e3b] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="lead-email" className="mb-1 block text-xs font-bold text-slate-700">
          {copy.emailLabel} <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="lead-email"
          type="email"
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={copy.emailPlaceholder}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="lead-service" className="mb-1 block text-xs font-bold text-slate-700">
          {copy.serviceLabel}
        </label>
        <select
          id="lead-service"
          required
          value={service}
          onChange={(event) => setService(event.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-[#0b6e3b] focus:outline-none"
        >
          {serviceOptions.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="lead-message" className="mb-1 block text-xs font-bold text-slate-700">
          {copy.messageLabel}
        </label>
        <textarea
          id="lead-message"
          rows={3}
          required
          minLength={2}
          maxLength={5000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={copy.messagePlaceholder}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}
      {submitted && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#084c27]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0b6e3b]" />
          <span>
            {copy.successMessage} If WhatsApp did not open,{" "}
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="underline">
              continue to WhatsApp
            </a>.
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#128749] to-[#08522a] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
      >
        {saving ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <WhatsAppIcon className="h-4 w-4" />}
        {saving ? copy.savingLabel : copy.submitLabel}
      </button>
    </form>
  );
}
