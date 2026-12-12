"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Globe,
  ShieldCheck,
} from "lucide-react";
import { LANG_LABELS, UI_TRANSLATIONS, type AppLang } from "@/lib/i18n";
import { JANTA_CONTACT } from "@/lib/constants";
import type { DigitalServiceModule } from "@/lib/modules";
import type { Branch, ServiceCatalogEntry, ServiceOrder } from "@/lib/types";

const STEP_TITLES = [
  "Service & Branch",
  "Application Details",
  "Review & Submit",
];

export function GenericServiceWizard({
  mod,
  subServices,
  branches,
}: {
  mod: DigitalServiceModule;
  subServices: ServiceCatalogEntry[];
  branches: Branch[];
}) {
  const searchParams = useSearchParams();
  const initialSubParam = searchParams.get("sub") || "";
  const defaultSub =
    subServices.find((s) => s.subServiceKey === initialSubParam) ||
    subServices[0];

  const [lang, setLang] = useState<AppLang>("en");
  const [step, setStep] = useState(0);
  const [selectedSubKey, setSelectedSubKey] = useState(
    defaultSub?.subServiceKey || ""
  );
  const [branchId, setBranchId] = useState(branches[0]?.id || "WADALA_WEST");

  // Applicant core details
  const [applicantName, setApplicantName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");

  // Dynamic module fields
  const [fieldValues, setFieldValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of mod.formFields) {
      if (f.type === "select" && f.options && f.options.length > 0) {
        init[f.key] = f.options[0];
      } else {
        init[f.key] = "";
      }
    }
    return init;
  });

  const [fileValues, setFileValues] = useState<Record<string, File | null>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);

  const selectedSub =
    subServices.find((s) => s.subServiceKey === selectedSubKey) || subServices[0];
  const t = UI_TRANSLATIONS[lang];

  function translateLabel(key: string, fallback: string): string {
    if (mod.slug === "nikah-nama") {
      if (key === "husbandName") return t.husbandName;
      if (key === "wifeName") return t.wifeName;
      if (key === "nikahDate") return t.nikahDate;
      if (key === "nikahPlace") return t.nikahPlace;
    }
    return fallback;
  }

  function validateStep(idx: number): string | null {
    if (idx === 0 && !selectedSub) {
      return "Please select a service option.";
    }
    if (idx === 1) {
      if (!applicantName.trim()) return "Please enter applicant full name.";
      if (mobile.replace(/\D/g, "").length !== 10) {
        return "Please enter a valid 10-digit mobile number.";
      }
      if (!email.trim() || !email.includes("@")) {
        return "Please enter a valid email address.";
      }
      for (const f of mod.formFields) {
        if (f.required && !String(fieldValues[f.key] || "").trim()) {
          return `Please fill in "${f.label}".`;
        }
      }
      for (const upload of mod.uploadFields) {
        if (upload.required && !fileValues[upload.key]) {
          return `Please upload "${upload.label.replace(" *", "")}".`;
        }
      }
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(s + 1, 2));
  }

  // Kept for compatibility with support-link copy generation.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function buildServiceWhatsAppUrl(orderId: string): string {
    const selectedBranch =
      branches.find((b) => b.id === branchId)?.name || branchId;

    const fieldLines = mod.formFields
      .map((f) => {
        const val = String(fieldValues[f.key] || "").trim();
        return val ? `*${f.label}:* ${val}` : null;
      })
      .filter((x): x is string => Boolean(x));

    const lines = [
      `*JANTA TELECOM - ${mod.title.toUpperCase()}*`,
      ``,
      `*Order ID:* ${orderId}`,
      `*Service:* ${selectedSub?.subServiceName || mod.title}`,
      `*Fee:* ₹${selectedSub?.price || 0}`,
      `*Branch:* ${selectedBranch}`,
      ``,
      `*Applicant Name:* ${applicantName.trim()}`,
      `*Mobile:* +91 ${mobile.replace(/\D/g, "")}`,
      `*Email:* ${email.trim()}`,
      ...fieldLines,
      ``,
      `*Documents:* Sharing required document photos directly in this WhatsApp chat.`,
    ].filter((x): x is string => x !== null);

    return `https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }

  async function handleSubmitOrder() {
    setError(null);
    for (let i = 0; i < 2; i++) {
      const err = validateStep(i);
      if (err) {
        setError(err);
        setStep(i);
        return;
      }
    }
    if (!selectedSub) return;

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("moduleSlug", mod.slug);
      fd.append("subServiceKey", selectedSub.subServiceKey);
      fd.append("branchId", branchId);
      fd.append("applicantName", applicantName.trim());
      fd.append("mobile", mobile.replace(/\D/g, ""));
      fd.append("email", email.trim());
      fd.append("paymentMethod", "Online Application");
      fd.append(
        "paymentTxnId",
        `ONLINE-SVC-${Math.floor(100000 + Math.random() * 900000)}`
      );

      for (const f of mod.formFields) {
        fd.append(`field_${f.key}`, fieldValues[f.key] || "");
      }
      for (const upload of mod.uploadFields) {
        const file = fileValues[upload.key];
        if (file) fd.append(`file_${upload.key}`, file);
      }

      const res = await fetch("/api/service-orders", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        order?: ServiceOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Failed to submit application.");
      }
      setSubmittedOrderId(data.order.orderId);
      setSubmitting(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
      setSubmitting(false);
    }
  }

  if (submittedOrderId) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#0b6e3b]" aria-hidden="true" />
        <h2 className="mt-5 text-2xl font-black text-slate-900">Application submitted</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
          Your documents were uploaded securely and your application is now queued for review.
        </p>
        <div className="mx-auto mt-5 max-w-sm rounded-2xl bg-emerald-50 px-4 py-3 font-mono text-lg font-black text-[#084c27]">
          {submittedOrderId}
        </div>
        <a href="/customer" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#0b6e3b] px-6 text-sm font-bold text-white hover:bg-[#08522a]">
          Track application
        </a>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6" dir={lang === "ur" ? "rtl" : "ltr"}>
      {/* Language Switcher + Progress Steps */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-extrabold text-[#084c27]">
            {mod.slug === "nikah-nama" ? t.nikahHeading : mod.title}
          </div>
          <div className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 p-1 text-xs font-bold">
            <Globe className="h-3.5 w-3.5 text-[#0b6e3b] ml-1.5" />
            {(["en", "hi", "ur"] as AppLang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                  lang === code
                    ? "bg-[#0b6e3b] text-white"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                {LANG_LABELS[code]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {STEP_TITLES.map((title, idx) => {
            const active = idx === step;
            const completed = idx < step;
            return (
              <button
                key={title}
                type="button"
                onClick={() => {
                  if (idx < step) {
                    setError(null);
                    setStep(idx);
                  }
                }}
                className={`rounded-xl px-2.5 py-2.5 text-left transition ${
                  active
                    ? "bg-[#0b6e3b] text-white shadow-xs"
                    : completed
                    ? "bg-emerald-50 text-[#084c27] border border-emerald-200 cursor-pointer"
                    : "bg-slate-50 text-slate-400"
                }`}
              >
                <div className="text-xs font-extrabold uppercase">
                  Step {idx + 1}
                </div>
                <div className="text-xs sm:text-sm font-bold truncate">{title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-3xl border border-emerald-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
        {/* STEP 1 */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                1. Choose Service Option &amp; Branch
              </h2>
              <p className="text-sm text-slate-600 mt-1">{mod.description}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {subServices.map((sub) => {
                const selected = selectedSub?.subServiceKey === sub.subServiceKey;
                return (
                  <button
                    key={sub.subServiceKey}
                    type="button"
                    onClick={() => setSelectedSubKey(sub.subServiceKey)}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                      selected
                        ? "border-[#0b6e3b] bg-emerald-50/80 ring-2 ring-emerald-500/30"
                        : "border-slate-200 hover:border-emerald-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-700">
                        {sub.timeline}
                      </span>
                      <span className="text-lg font-black text-[#084c27]">
                        ₹{sub.price}
                      </span>
                    </div>
                    <div className="mt-1.5 font-extrabold text-sm text-slate-900">
                      {sub.subServiceName}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{sub.description}</p>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Select Preferred Janta Telecom Branch
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {branches.map((b) => (
                  <label
                    key={b.id}
                    className={`rounded-xl border p-3.5 cursor-pointer transition ${
                      branchId === b.id
                        ? "border-[#0b6e3b] bg-emerald-50/70"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                      <input
                        type="radio"
                        name="branchId"
                        checked={branchId === b.id}
                        onChange={() => setBranchId(b.id)}
                        className="accent-[#0b6e3b]"
                      />
                      <span>{b.name}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{b.address}</div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                2. Applicant &amp; {mod.shortTitle} Details
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {mod.slug === "nikah-nama" ? t.nikahSub : mod.tagline}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Applicant Full Name *
                </label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  WhatsApp Mobile (10 Digits) *
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  placeholder="Updates sent on WhatsApp"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0b6e3b] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-emerald-100 grid gap-4 sm:grid-cols-2">
              {mod.formFields.map((field) => {
                const label = `${translateLabel(field.key, field.label)}${
                  field.required ? " *" : ""
                }`;
                if (field.type === "textarea") {
                  return (
                    <div key={field.key} className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {label}
                      </label>
                      <textarea
                        rows={2}
                        value={fieldValues[field.key] || ""}
                        onChange={(e) =>
                          setFieldValues((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        placeholder={field.placeholder}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-[#0b6e3b] focus:outline-none"
                      />
                    </div>
                  );
                }
                if (field.type === "select" && field.options) {
                  return (
                    <div key={field.key}>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {label}
                      </label>
                      <select
                        value={fieldValues[field.key] || field.options[0]}
                        onChange={(e) =>
                          setFieldValues((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
                      >
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }
                return (
                  <div key={field.key}>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {label}
                    </label>
                    <input
                      type={field.type === "date" ? "date" : "text"}
                      value={fieldValues[field.key] || ""}
                      onChange={(e) =>
                        setFieldValues((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0b6e3b] focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>

            <div className="border-t border-emerald-100 pt-5">
              <div className="mb-3">
                <h3 className="text-sm font-extrabold text-[#084c27]">Upload required documents</h3>
                <p className="mt-1 text-xs text-slate-500">PDF, JPG, PNG or WebP files up to 5MB each.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {mod.uploadFields.map((upload) => (
                  <label key={upload.key} className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/40 p-4 text-xs font-bold text-slate-700">
                    <span className="block">{upload.label}</span>
                    <span className="mt-1 block font-normal text-slate-500">{upload.hint}</span>
                    <input
                      type="file"
                      accept={upload.accept}
                      onChange={(event) => setFileValues((prev) => ({ ...prev, [upload.key]: event.target.files?.[0] || null }))}
                      className="mt-3 block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-[#0b6e3b] file:px-3 file:py-2 file:font-bold file:text-white"
                    />
                    {fileValues[upload.key] && <span className="mt-2 block truncate text-emerald-800">{fileValues[upload.key]?.name}</span>}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Review & Submit */}
        {step === 2 && selectedSub && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                3. Review &amp; Submit Application
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Review your details below and submit your application and documents securely online.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-2xl border border-emerald-200 bg-[#f7fbf9] p-5 space-y-3">
                <div className="text-xs font-extrabold uppercase text-emerald-800">
                  Service Summary
                </div>
                <div className="text-base font-black text-slate-900">
                  {selectedSub.subServiceName}
                </div>
                <div className="text-xs text-slate-600 space-y-1 border-b border-emerald-100 pb-3">
                  <div>
                    <strong>Branch:</strong>{" "}
                    {branches.find((b) => b.id === branchId)?.name || branchId}
                  </div>
                  <div>
                    <strong>Timeline:</strong> {selectedSub.timeline}
                  </div>
                </div>
                <div className="flex justify-between text-base font-black text-[#084c27]">
                  <span>Service Fee</span>
                  <span>₹{selectedSub.price}</span>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-2 text-xs sm:text-sm text-slate-700">
                  <div className="text-xs font-extrabold uppercase text-emerald-800">
                    Application Details Summary
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    <div>
                      <strong>Applicant:</strong> {applicantName}
                    </div>
                    <div>
                      <strong>Mobile:</strong> +91 {mobile}
                    </div>
                    <div className="sm:col-span-2">
                      <strong>Email:</strong> {email}
                    </div>
                    {mod.formFields.map((f) => {
                      const val = String(fieldValues[f.key] || "").trim();
                      if (!val) return null;
                      return (
                        <div key={f.key} className="sm:col-span-2">
                          <strong>{f.label}:</strong> {val}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#0b6e3b] shrink-0" />
                  <span>
                    Your files are stored with the application and the Order ID can be tracked from the customer portal.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep((s) => s - 1);
              }}
              className="w-full sm:w-auto text-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Back
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {step < 2 ? (
            <button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto text-center rounded-xl bg-[#0b6e3b] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#08522a] cursor-pointer"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitOrder}
              className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-xl bg-gradient-to-r from-[#128749] to-[#08522a] px-6 sm:px-7 py-3 text-sm font-black text-white shadow-md hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? "Submitting application..."
                : "Submit application"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
