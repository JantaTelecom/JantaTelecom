"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  CORRECTION_FIELD_LABELS,
  JANTA_CONTACT,
  PAN_SERVICES,
} from "@/lib/constants";
import type {
  ApplicantCategory,
  CorrectionField,
  PanOrder,
  PanServiceType,
} from "@/lib/types";

const STEP_TITLES = [
  "Service Type",
  "Personal Details",
  "Review & Submit",
];

const ALL_PAN_TYPES: PanServiceType[] = [
  "NEW_PAN",
  "PAN_CORRECTION",
  "PAN_REPRINT",
  "MINOR_PAN",
  "COMPANY_PAN",
];

const ALL_CORRECTION_FIELDS: CorrectionField[] = [
  "NAME",
  "FATHER_NAME",
  "DOB",
  "GENDER",
  "PHOTO_SIGNATURE",
  "ADDRESS",
  "CONTACT",
];

export function PanApplicationWizard() {
  const searchParams = useSearchParams();
  const initialTypeParam = (searchParams.get("type") || "NEW_PAN").toUpperCase();
  const initialService: PanServiceType =
    initialTypeParam in PAN_SERVICES
      ? (initialTypeParam as PanServiceType)
      : "NEW_PAN";

  const [step, setStep] = useState(0);
  const [serviceType, setServiceType] = useState<PanServiceType>(initialService);
  const applicantCategory: ApplicantCategory =
    serviceType === "MINOR_PAN"
      ? "MINOR"
      : serviceType === "COMPANY_PAN"
      ? "COMPANY_TRUST"
      : "INDIVIDUAL";

  // Correction fields
  const [existingPanNumber, setExistingPanNumber] = useState("");
  const [correctionFields, setCorrectionFields] = useState<CorrectionField[]>([
    "NAME",
  ]);
  const [correctedName, setCorrectedName] = useState("");
  const [correctedFatherName, setCorrectedFatherName] = useState("");
  const [correctedDob, setCorrectedDob] = useState("");
  const [correctedGender, setCorrectedGender] = useState("");
  const [correctionReason, setCorrectionReason] = useState("");

  // Personal Details
  const [fullName, setFullName] = useState("");
  const [nameOnPan, setNameOnPan] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "TRANSGENDER">("MALE");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [stateName, setStateName] = useState("Maharashtra");
  const [pincode, setPincode] = useState("");

  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [existingPanFile, setExistingPanFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);

  const serviceConfig = PAN_SERVICES[serviceType];

  function toggleCorrectionField(field: CorrectionField) {
    setCorrectionFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  }

  function validateStep(targetStep: number): string | null {
    if (targetStep === 0) {
      if (serviceConfig.requiresExistingPan) {
        if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(existingPanNumber.trim().toUpperCase())) {
          return "Please enter a valid 10-character Existing PAN Number (e.g., ABCDE1234F).";
        }
      }
      if (serviceType === "PAN_CORRECTION" && correctionFields.length === 0) {
        return "Please select at least one field to update/correct.";
      }
    }

    if (targetStep === 1) {
      if (!fullName.trim()) return "Please enter the applicant's full name.";
      if (!fatherName.trim()) return "Please enter father's name.";
      if (!dob) return "Please select date of birth.";
      if (aadhaarNumber.replace(/\D/g, "").length !== 12) {
        return "Please enter a valid 12-digit Aadhaar number.";
      }
      if (mobile.replace(/\D/g, "").length !== 10) {
        return "Please enter a valid 10-digit WhatsApp mobile number.";
      }
      if (!email.trim() || !email.includes("@")) {
        return "Please enter a valid email address.";
      }
      if (!addressLine.trim() || !city.trim() || !stateName.trim()) {
        return "Please fill in your complete residential address.";
      }
      if (pincode.replace(/\D/g, "").length !== 6) {
        return "Please enter a valid 6-digit PIN code.";
      }
      if (!aadhaarFile) return "Please upload the Aadhaar document.";
      if (!photoFile) return "Please upload a passport-size photograph.";
      if (!signatureFile) return "Please upload your signature.";
      if (serviceConfig.requiresExistingPan && !existingPanFile) {
        return "Please upload the existing PAN document.";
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
    if (!nameOnPan && fullName) {
      setNameOnPan(fullName.trim().toUpperCase());
    }
    setStep((s) => Math.min(s + 1, 2));
  }

  // Kept for compatibility with support-link copy generation.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function buildPanWhatsAppUrl(orderId: string): string {
    const cleanMobile = mobile.replace(/\D/g, "");
    const cleanAadhaar = aadhaarNumber.replace(/\D/g, "");
    const cleanPin = pincode.replace(/\D/g, "");

    const lines = [
      `*JANTA TELECOM - PAN APPLICATION*`,
      ``,
      `*Order ID:* ${orderId}`,
      `*Service:* ${serviceConfig.title} (${serviceConfig.formCode})`,
      `*Total Fee:* ₹${serviceConfig.fee} (Govt ₹${serviceConfig.govtFee} + Service ₹${serviceConfig.serviceCharge})`,
      ``,
      `*Applicant Name:* ${fullName.trim()}`,
      `*Name on PAN:* ${(nameOnPan || fullName).trim().toUpperCase()}`,
      `*Father's Name:* ${fatherName.trim()}`,
      motherName.trim() ? `*Mother's Name:* ${motherName.trim()}` : null,
      `*Date of Birth:* ${dob}`,
      `*Gender:* ${gender}`,
      `*Aadhaar Number:* ${cleanAadhaar}`,
      `*Mobile:* +91 ${cleanMobile}`,
      `*Email:* ${email.trim()}`,
      `*Address:* ${addressLine.trim()}, ${city.trim()}, ${stateName.trim()} - ${cleanPin}`,
      serviceConfig.requiresExistingPan
        ? `*Existing PAN:* ${existingPanNumber.trim().toUpperCase()}`
        : null,
      serviceType === "PAN_CORRECTION" && correctionFields.length > 0
        ? `*Correction Fields:* ${correctionFields.map((f) => CORRECTION_FIELD_LABELS[f]).join(", ")}`
        : null,
      serviceType === "PAN_CORRECTION" && correctedName.trim()
        ? `*Corrected Name:* ${correctedName.trim()}`
        : null,
      serviceType === "PAN_CORRECTION" && correctedFatherName.trim()
        ? `*Corrected Father's Name:* ${correctedFatherName.trim()}`
        : null,
      serviceType === "PAN_CORRECTION" && correctedDob.trim()
        ? `*Corrected DOB:* ${correctedDob.trim()}`
        : null,
      serviceType === "PAN_CORRECTION" && correctedGender.trim()
        ? `*Corrected Gender:* ${correctedGender.trim()}`
        : null,
      serviceType === "PAN_CORRECTION" && correctionReason.trim()
        ? `*Correction Remarks:* ${correctionReason.trim()}`
        : null,
      ``,
      `*Documents:* Sharing Aadhaar Card, Photograph & Signature images directly in this WhatsApp chat.`,
    ].filter((x): x is string => Boolean(x));

    return `https://wa.me/${JANTA_CONTACT.primaryWhatsapp}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }

  async function handlePayAndSubmit() {
    setError(null);
    for (let i = 0; i < 2; i++) {
      const err = validateStep(i);
      if (err) {
        setError(err);
        setStep(i);
        return;
      }
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("serviceType", serviceType);
      fd.append("applicantCategory", applicantCategory);
      fd.append("fullName", fullName.trim());
      fd.append("nameOnPan", (nameOnPan || fullName).trim().toUpperCase());
      fd.append("fatherName", fatherName.trim());
      fd.append("motherName", motherName.trim());
      fd.append("dob", dob);
      fd.append("gender", gender);
      fd.append("aadhaarNumber", aadhaarNumber.replace(/\D/g, ""));
      fd.append("mobile", mobile.replace(/\D/g, ""));
      fd.append("email", email.trim());
      fd.append("addressLine", addressLine.trim());
      fd.append("city", city.trim());
      fd.append("state", stateName.trim());
      fd.append("pincode", pincode.replace(/\D/g, ""));

      if (serviceConfig.requiresExistingPan) {
        fd.append("existingPanNumber", existingPanNumber.trim().toUpperCase());
      }
      if (serviceType === "PAN_CORRECTION") {
        fd.append("correctionFields", JSON.stringify(correctionFields));
        fd.append("correctedName", correctedName.trim());
        fd.append("correctedFatherName", correctedFatherName.trim());
        fd.append("correctedDob", correctedDob.trim());
        fd.append("correctedGender", correctedGender.trim());
        fd.append("correctionReason", correctionReason.trim());
      }

      if (aadhaarFile) fd.append("aadhaarDoc", aadhaarFile);
      if (photoFile) fd.append("photoDoc", photoFile);
      if (signatureFile) fd.append("signatureDoc", signatureFile);
      if (existingPanFile) fd.append("existingPanDoc", existingPanFile);

      const txnId = `ONLINE-PAN-${Math.floor(100000 + Math.random() * 900000)}`;
      fd.append("paymentMethod", "Online Application");
      fd.append("paymentTxnId", txnId);

      const res = await fetch("/api/orders", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        order?: PanOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Failed to submit PAN application.");
      }

      setSubmittedOrderId(data.order.orderId);
      setSubmitting(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong during submission."
      );
      setSubmitting(false);
    }
  }

  if (submittedOrderId) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#0e713c]" aria-hidden="true" />
        <h2 className="mt-5 text-2xl font-black text-slate-900">PAN application submitted</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
          Your PAN details and documents were uploaded securely. Keep this Order ID for tracking.
        </p>
        <div className="mx-auto mt-5 max-w-sm rounded-2xl bg-emerald-50 px-4 py-3 font-mono text-lg font-black text-[#084c27]">
          {submittedOrderId}
        </div>
        <a href="/customer" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#0e713c] px-6 text-sm font-bold text-white hover:bg-[#08522a]">
          Track application
        </a>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Progress Header */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs">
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
                className={`rounded-xl px-2 py-2.5 text-left transition ${
                  active
                    ? "bg-[#0e713c] text-white shadow-xs"
                    : completed
                    ? "bg-emerald-50 text-[#084c27] border border-emerald-200 cursor-pointer"
                    : "bg-slate-50 text-slate-400"
                }`}
              >
                <div className="text-xs font-extrabold uppercase tracking-wider">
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

      {/* Main Step Card */}
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm">
        {/* STEP 1: Service Selection */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                1. Choose PAN Application Type
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Select <strong>New PAN Card</strong> or{" "}
                <strong>PAN Correction / Update</strong> (or Reprint / Minor / Entity).
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ALL_PAN_TYPES.map((type) => {
                const cfg = PAN_SERVICES[type];
                const selected = serviceType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setServiceType(type)}
                    className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                      selected
                        ? "border-[#0e713c] bg-emerald-50/80 ring-2 ring-emerald-500/30"
                        : "border-slate-200 hover:border-emerald-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-xs font-bold text-[#0e713c]">
                        {cfg.formCode}
                      </span>
                      <span className="text-base font-black text-[#084c27]">
                        ₹{cfg.fee}
                      </span>
                    </div>
                    <div className="mt-2.5 font-extrabold text-slate-900 text-sm">
                      {cfg.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                      {cfg.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Existing PAN & Correction Fields */}
            {serviceConfig.requiresExistingPan && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 space-y-5">
                <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
                  <RefreshCw className="h-4 w-4 text-amber-700" />
                  {serviceType === "PAN_CORRECTION"
                    ? "PAN Correction Details (CSF Form)"
                    : "Existing PAN Details for Reprint"}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Existing 10-Digit PAN Number *
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={existingPanNumber}
                      onChange={(e) =>
                        setExistingPanNumber(e.target.value.toUpperCase())
                      }
                      placeholder="e.g. ABCDE1234F"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase focus:border-[#0e713c] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Reason for {serviceType === "PAN_CORRECTION" ? "Correction" : "Reprint"}
                    </label>
                    <input
                      type="text"
                      value={correctionReason}
                      onChange={(e) => setCorrectionReason(e.target.value)}
                      placeholder="e.g. Name spelling mismatch / Lost card"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                    />
                  </div>
                </div>

                {serviceType === "PAN_CORRECTION" && (
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-slate-800 mb-2">
                        Select Fields You Want to Correct / Update *
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                        {ALL_CORRECTION_FIELDS.map((field) => {
                          const checked = correctionFields.includes(field);
                          return (
                            <label
                              key={field}
                              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition ${
                                checked
                                  ? "border-[#0e713c] bg-emerald-50 text-[#084c27]"
                                  : "border-slate-200 bg-white text-slate-700"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleCorrectionField(field)}
                                className="accent-[#0e713c]"
                              />
                              <span>{CORRECTION_FIELD_LABELS[field]}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {correctionFields.includes("NAME") && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Corrected Full Name (as per Aadhaar)
                          </label>
                          <input
                            type="text"
                            value={correctedName}
                            onChange={(e) => setCorrectedName(e.target.value)}
                            placeholder="Enter corrected full name"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
                          />
                        </div>
                      )}
                      {correctionFields.includes("FATHER_NAME") && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Corrected Father&apos;s Name
                          </label>
                          <input
                            type="text"
                            value={correctedFatherName}
                            onChange={(e) => setCorrectedFatherName(e.target.value)}
                            placeholder="Enter corrected father's name"
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
                          />
                        </div>
                      )}
                      {correctionFields.includes("DOB") && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Corrected Date of Birth
                          </label>
                          <input
                            type="date"
                            value={correctedDob}
                            onChange={(e) => setCorrectedDob(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
                          />
                        </div>
                      )}
                      {correctionFields.includes("GENDER") && (
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Corrected Gender
                          </label>
                          <select
                            value={correctedGender}
                            onChange={(e) => setCorrectedGender(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-[#0e713c] focus:outline-none"
                          >
                            <option value="">Select corrected gender</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="TRANSGENDER">Transgender</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Personal Details */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                2. Applicant Personal &amp; Address Details
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Enter details exactly as printed on your Aadhaar Card.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name (as per Aadhaar) *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Amit Rajesh Verma"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Name to Print on PAN Card
                </label>
                <input
                  type="text"
                  value={nameOnPan}
                  onChange={(e) => setNameOnPan(e.target.value.toUpperCase())}
                  placeholder="AMIT RAJESH VERMA"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-[#0e713c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Father&apos;s Full Name *
                </label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  placeholder="e.g. Rajesh Verma"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mother&apos;s Name (Optional)
                </label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Gender *
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as "MALE" | "FEMALE" | "TRANSGENDER")
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                >
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="TRANSGENDER">Transgender</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  12-Digit Aadhaar Number *
                </label>
                <input
                  type="text"
                  maxLength={12}
                  value={aadhaarNumber}
                  onChange={(e) =>
                    setAadhaarNumber(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="12 digits (e.g. 458923419012)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  WhatsApp Mobile Number (10 Digits) *
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                  placeholder="Slip ready alert sent here"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0e713c] focus:outline-none"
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
                  placeholder="e-PAN & updates delivered here"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Complete Address (Flat / Building / Road / Area) *
                </label>
                <input
                  type="text"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="House/Flat No., Building, Street, Locality"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  PIN Code (6 Digits) *
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="400031"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-[#0e713c] focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-emerald-100 pt-5">
              <div className="mb-3">
                <h3 className="text-sm font-extrabold text-[#084c27]">Upload PAN documents</h3>
                <p className="mt-1 text-xs text-slate-500">PDF, JPG, PNG or WebP files up to 5MB each.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Aadhaar Card *", file: aadhaarFile, setFile: setAadhaarFile, accept: "image/*,application/pdf" },
                  { label: "Passport Photo *", file: photoFile, setFile: setPhotoFile, accept: "image/*" },
                  { label: "Signature *", file: signatureFile, setFile: setSignatureFile, accept: "image/*" },
                  ...(serviceConfig.requiresExistingPan ? [{ label: "Existing PAN Card *", file: existingPanFile, setFile: setExistingPanFile, accept: "image/*,application/pdf" }] : []),
                ].map((upload) => (
                  <label key={upload.label} className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/40 p-4 text-xs font-bold text-slate-700">
                    <span className="block">{upload.label}</span>
                    <input
                      type="file"
                      accept={upload.accept}
                      onChange={(event) => upload.setFile(event.target.files?.[0] || null)}
                      className="mt-3 block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-[#0e713c] file:px-3 file:py-2 file:font-bold file:text-white"
                    />
                    {upload.file && <span className="mt-2 block truncate text-emerald-800">{upload.file.name}</span>}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Review & Submit */}
        {step === 2 && (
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
                <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  Order &amp; Fee Summary
                </div>
                <div className="text-base font-black text-slate-900">
                  {serviceConfig.title} ({serviceConfig.formCode})
                </div>
                <div className="space-y-1.5 text-sm pt-2 border-t border-emerald-100">
                  <div className="flex justify-between text-slate-600">
                    <span>Govt. PAN Portal Fee</span>
                    <span>₹{serviceConfig.govtFee}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Janta Telecom Processing Fee</span>
                    <span>₹{serviceConfig.serviceCharge}</span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 pt-2 text-base font-black text-[#084c27]">
                    <span>Service Fee</span>
                    <span>₹{serviceConfig.fee}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-2.5 text-xs sm:text-sm text-slate-700">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    Application Details Summary
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-2">
                    <div>
                      <strong>Applicant:</strong> {fullName}
                    </div>
                    <div>
                      <strong>Name on PAN:</strong> {(nameOnPan || fullName).toUpperCase()}
                    </div>
                    <div>
                      <strong>Father&apos;s Name:</strong> {fatherName}
                    </div>
                    <div>
                      <strong>DOB / Gender:</strong> {dob} ({gender})
                    </div>
                    <div>
                      <strong>Aadhaar:</strong> {aadhaarNumber}
                    </div>
                    <div>
                      <strong>Mobile:</strong> +91 {mobile}
                    </div>
                    <div className="sm:col-span-2">
                      <strong>Email:</strong> {email}
                    </div>
                    <div className="sm:col-span-2">
                      <strong>Address:</strong> {addressLine}, {city}, {stateName} - {pincode}
                    </div>
                    {existingPanNumber && (
                      <div className="sm:col-span-2">
                        <strong>Existing PAN:</strong> {existingPanNumber}
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#0e713c] shrink-0" />
                  <span>
                    Your files are stored with the application and the Order ID can be tracked from the customer portal.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep((s) => s - 1);
              }}
              className="inline-flex w-full sm:w-auto justify-center items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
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
              className="inline-flex w-full sm:w-auto justify-center items-center rounded-xl bg-[#0e713c] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#08522a] transition cursor-pointer"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handlePayAndSubmit}
              className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-xl bg-gradient-to-r from-[#0e713c] to-[#08522a] px-6 sm:px-7 py-3 text-sm font-black text-white shadow-md hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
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
