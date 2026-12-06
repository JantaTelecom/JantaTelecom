import type {
  CorrectionField,
  OrderStatus,
  PanServiceType,
  ProviderName,
} from "./types";

export const JANTA_CONTACT = {
  brandName: "JANTA TELECOM",
  tagline: "Your Trusted Documentation Service Centre",
  address:
    "45, Ground Floor, Wadala Station, BMC Market, R A K Road, Wadala, Mumbai, Maharashtra, India - 400031",
  phones: ["7977738559", "7021732804"],
  supportPhone: "7738372557",
  primaryWhatsapp: "917977738559",
  email: "jantatelecom4128@gmail.com",
};

export interface PanServiceConfig {
  type: PanServiceType;
  title: string;
  shortTitle: string;
  formCode: string;
  fee: number;
  govtFee: number;
  serviceCharge: number;
  processingDays: string;
  description: string;
  highlights: string[];
  requiresExistingPan: boolean;
}

export const PAN_SERVICES: Record<PanServiceType, PanServiceConfig> = {
  NEW_PAN: {
    type: "NEW_PAN",
    title: "New PAN Card",
    shortTitle: "New PAN",
    formCode: "Form 49A",
    fee: 250,
    govtFee: 107,
    serviceCharge: 143,
    processingDays: "3–5 Working Days (e-PAN) | 10–15 Days Physical",
    description:
      "Apply online for a brand new Permanent Account Number (PAN) for Indian citizens with Aadhaar verification.",
    highlights: [
      "Authorized Protean (NSDL) & UTIITSL filing",
      "Instant digital acknowledgement slip PDF",
      "Automatic WhatsApp alert when slip is ready",
    ],
    requiresExistingPan: false,
  },
  PAN_CORRECTION: {
    type: "PAN_CORRECTION",
    title: "PAN Correction / Update",
    shortTitle: "PAN Correction",
    formCode: "CSF Form",
    fee: 250,
    govtFee: 107,
    serviceCharge: 143,
    processingDays: "5–7 Working Days",
    description:
      "Update or correct Name, Father's Name, Date of Birth, Gender, Photo, or Signature on your existing PAN Card.",
    highlights: [
      "Supports all CSF correction fields",
      "Keep same 10-digit PAN number",
      "Updated e-PAN & physical card dispatch",
    ],
    requiresExistingPan: true,
  },
  PAN_REPRINT: {
    type: "PAN_REPRINT",
    title: "PAN Reprint / Lost PAN",
    shortTitle: "PAN Reprint",
    formCode: "Reprint Request",
    fee: 200,
    govtFee: 50,
    serviceCharge: 150,
    processingDays: "5–10 Working Days",
    description:
      "Order a physical duplicate/reprint of your damaged or lost PAN card without changing any existing details.",
    highlights: [
      "Fast reprint processing",
      "Delivered to Aadhaar address",
      "Digital slip download from your account",
    ],
    requiresExistingPan: true,
  },
  MINOR_PAN: {
    type: "MINOR_PAN",
    title: "Minor PAN Card",
    shortTitle: "Minor PAN",
    formCode: "Form 49A (Minor)",
    fee: 250,
    govtFee: 107,
    serviceCharge: 143,
    processingDays: "5–7 Working Days",
    description:
      "Apply for a PAN card for applicants below 18 years of age with parent/guardian verification.",
    highlights: [
      "Parent/guardian details included",
      "Ideal for bank accounts & investments",
      "Track status online anytime",
    ],
    requiresExistingPan: false,
  },
  COMPANY_PAN: {
    type: "COMPANY_PAN",
    title: "Company / Trust / Firm PAN",
    shortTitle: "Company / Trust PAN",
    formCode: "Form 49A (Entity)",
    fee: 500,
    govtFee: 107,
    serviceCharge: 393,
    processingDays: "5–10 Working Days",
    description:
      "PAN Card application for Partnership Firms, LLPs, Private Limited Companies, Trusts, and Societies.",
    highlights: [
      "Dedicated compliance review",
      "Entity registration verification",
      "Authorized portal submission",
    ],
    requiresExistingPan: false,
  },
};

export const CORRECTION_FIELD_LABELS: Record<CorrectionField, string> = {
  NAME: "Applicant Full Name",
  FATHER_NAME: "Father's Name",
  DOB: "Date of Birth",
  GENDER: "Gender",
  PHOTO_SIGNATURE: "Photo & Signature Mismatch",
  ADDRESS: "Communication Address",
  CONTACT: "Mobile Number / Email",
};

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    shortLabel: string;
    description: string;
    stepIndex: number;
    badgeClass: string;
  }
> = {
  PAID_PENDING_VERIFICATION: {
    label: "Order Placed & Paid",
    shortLabel: "Paid (Pending Review)",
    description:
      "Payment received. Your application is queued for document verification at Janta Telecom.",
    stepIndex: 0,
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  UNDER_VERIFICATION: {
    label: "Documents Under Verification",
    shortLabel: "Under Verification",
    description:
      "Our operator is reviewing your Aadhaar, photograph, signature, and application details.",
    stepIndex: 1,
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
  SUBMITTED_TO_PROVIDER: {
    label: "Processed via Authorized PAN Provider",
    shortLabel: "Submitted to Provider",
    description:
      "Application has been submitted through an authorized PAN service provider portal.",
    stepIndex: 2,
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  SLIP_READY: {
    label: "Acknowledgement Slip Ready",
    shortLabel: "Slip Ready",
    description:
      "Your official PAN acknowledgement slip PDF is uploaded and ready to download.",
    stepIndex: 3,
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  REJECTED_ACTION_REQUIRED: {
    label: "Action Required / Document Issue",
    shortLabel: "Action Required",
    description:
      "Please review admin remarks or contact Janta Telecom on WhatsApp to resolve document issues.",
    stepIndex: 1,
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
  },
};

export const PROVIDER_INFO: Record<
  ProviderName,
  { label: string; portalUrl: string; description: string }
> = {
  PROTEAN_NSDL: {
    label: "Protean (formerly NSDL e-Gov)",
    portalUrl: "https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html",
    description: "Authorized Protean TIN-FC / PAN Facilitation Portal",
  },
  UTIITSL: {
    label: "UTIITSL PAN Service Agency (PSA)",
    portalUrl: "https://www.pan.utiitsl.com/",
    description: "Authorized UTIITSL PSA Agent Portal",
  },
};

export const OTHER_DOCUMENTATION_SERVICES = [
  {
    title: "Marriage Certificate",
    subtitle: "Maharashtra Govt. Registration",
    charges: [
      { period: "2018 onwards", price: "₹3,000" },
      { period: "2010 – 2017", price: "₹5,000" },
      { period: "Before 2010", price: "₹8,000" },
    ],
    documents: [
      "Husband & Wife: Aadhaar Card, PAN Card, School Leaving Certificate",
      "4 Witnesses: Aadhaar Card copy of all 4 witnesses",
      "Additional: Nikah Nama / Marriage Proof & Wedding Card",
    ],
  },
  {
    title: "Marriage Registration Support",
    subtitle: "End-to-End BMC & Sub-Registrar Guidance",
    charges: [],
    documents: [
      "Document pre-verification at Wadala office",
      "Appointment scheduling & witness verification",
    ],
  },
  {
    title: "Document Verification",
    subtitle: "Aadhaar, PAN, Gazette & Affidavits",
    charges: [],
    documents: [
      "Name mismatch & spelling rectification support",
      "Gazette notification & legal affidavit assistance",
    ],
  },
  {
    title: "Other Documentation Services",
    subtitle: "Passport, Ration Card, Domicile & More",
    charges: [],
    documents: [
      "Passport online application & appointment",
      "Income, Caste, Domicile & Shop Act (Gumasta)",
    ],
  },
];
