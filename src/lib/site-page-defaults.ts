export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | JsonObject;

export type JsonObject = { [key: string]: JsonValue };
export type SitePageSlug = "process" | "about" | "contact";

type Action = JsonObject & { label: string; href: string };
type ImageContent = JsonObject & { url: string; alt: string };

export type ProcessPageContent = JsonObject & {
  hero: JsonObject & {
    eyebrow: string;
    title: string;
    accent: string;
    description: string;
    actions: Action[];
    highlights: string[];
    image: ImageContent;
    imageLabel: string;
    imageTitle: string;
    imageCta: string;
    imageCtaHref: string;
  };
  marriage: JsonObject & {
    heading: string;
    steps: Array<JsonObject & { step: string; title: string; description: string; tag: string }>;
    images: ImageContent[];
    imageLabel: string;
  };
  pan: JsonObject & {
    eyebrow: string;
    heading: string;
    description: string;
    applicationLabel: string;
    applicationHref: string;
    steps: Array<JsonObject & { step: string; title: string; description: string }>;
    statusHeading: string;
    statusLabel: string;
    milestones: Array<JsonObject & { status: string; detail: string }>;
    trackLabel: string;
    trackHref: string;
    documentsLabel: string;
    documentsHref: string;
  };
  documents: JsonObject & {
    marriageHeading: string;
    marriageGroups: Array<JsonObject & {
      title: string;
      subtitle: string;
      items: Array<JsonObject & { document: string; note: string }>;
    }>;
    panEyebrow: string;
    panHeading: string;
    panDescription: string;
    newPanActionLabel: string;
    newPanActionHref: string;
    correctionActionLabel: string;
    correctionActionHref: string;
    newPanHeading: string;
    newPanCount: string;
    newPanItems: Array<JsonObject & { title: string; description: string }>;
    correctionHeading: string;
    correctionCount: string;
    correctionItems: string[];
    privacyNote: string;
    fileTypes: string;
  };
  bottomCta: JsonObject & {
    heading: string;
    description: string;
    whatsappLabel: string;
    whatsappHref: string;
    phoneLabel: string;
    phoneHref: string;
  };
};

export type AboutPageContent = JsonObject & {
  hero: JsonObject & {
    eyebrowPrefix: string;
    brandName: string;
    title: string;
    accent: string;
    descriptionPrefix: string;
    descriptionSuffix: string;
    image: ImageContent;
    imageAddress: string;
    imageLabel: string;
    whatsappLabel: string;
    whatsappHref: string;
    actions: Action[];
  };
  pillars: Array<JsonObject & { title: string; description: string }>;
  highlights: JsonObject & {
    heading: string;
    items: Array<JsonObject & { label: string }>;
  };
  eligibility: JsonObject & {
    heading: string;
    images: ImageContent[];
    applicantHeading: string;
    applicants: string[];
    applicantAction: Action;
    benefitsHeading: string;
    benefits: string[];
    benefitsAction: Action;
  };
  bottomCta: JsonObject & {
    heading: string;
    description: string;
    whatsappLabel: string;
    whatsappHref: string;
    phoneLabel: string;
    phoneHref: string;
  };
};

export type ContactPageContent = JsonObject & {
  contactDetails: JsonObject & {
    brandName: string;
    address: string;
    phones: string[];
    supportPhone: string;
    whatsappNumber: string;
    email: string;
    officeHours: string;
    onlineHours: string;
    mapsUrl: string;
  };
  hero: JsonObject & {
    eyebrow: string;
    title: string;
    accent: string;
    description: string;
    image: ImageContent;
    imageLabel: string;
    imageAddress: string;
    portalLabel: string;
    portalHref: string;
    actions: Action[];
  };
  cards: JsonObject & {
    officeTitle: string;
    phoneTitle: string;
    emailTitle: string;
    hoursTitle: string;
    supportLabel: string;
  };
  inquiry: JsonObject & {
    eyebrow: string;
    heading: string;
    description: string;
    supportEyebrow: string;
    supportHeading: string;
    supportDescription: string;
    whatsappLabel: string;
    supportPhoneLabel: string;
    mapsLabel: string;
    portalLabel: string;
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
    formServiceOptions: string[];
  };
};

export interface SitePageContentBySlug {
  process: ProcessPageContent;
  about: AboutPageContent;
  contact: ContactPageContent;
}

export const SITE_PAGE_DEFAULTS: SitePageContentBySlug = {
  process: {
    hero: {
      eyebrow: "Step-by-Step Transparent Process",
      title: "Simple, Guided Process from",
      accent: "Documents to Delivery",
      description:
        "See exactly how your Marriage Certificate registration at our Wadala office and your Online PAN Card application move from verification to official certificate or slip PDF download.",
      actions: [
        { label: "Start PAN Application", href: "/apply/pan" },
        { label: "Document Checklist", href: "/documents" },
        { label: "Required Documents", href: "#documents" },
        { label: "Track Order", href: "/track" },
      ],
      highlights: ["Pre-Verified Forms", "Fast Turnaround", "Dedicated Support"],
      image: { url: "/images/signing-hands.jpg", alt: "Signing Marriage Registration Certificate" },
      imageLabel: "Zero-Hassle Guidance",
      imageTitle: "4 Clear Steps to Completion",
      imageCta: "WhatsApp Us",
      imageCtaHref: "https://wa.me/917977738559",
    },
    marriage: {
      heading: "Marriage Certificate — 4-Step Process",
      steps: [
        {
          step: "01",
          title: "Share Documents for Verification",
          description:
            "Share your Aadhaar, PAN, School Leaving Certificate, Nikah Nama, Wedding Card & 4 witness IDs at our Wadala office or on WhatsApp.",
          tag: "Day 1 • Pre-Check",
        },
        {
          step: "02",
          title: "Guided Form & Slot Preparation",
          description:
            "Our team verifies spelling & proofs, prepares your Maharashtra registration file, and confirms your Sub-Registrar appointment.",
          tag: "Step 2 • Guidance",
        },
        {
          step: "03",
          title: "Official Registration Submission",
          description:
            "Husband, wife, and witnesses complete biometric & signature verification smoothly with our end-to-end support.",
          tag: "Step 3 • Filing",
        },
        {
          step: "04",
          title: "Receive Marriage Certificate",
          description:
            "Collect your official Government of Maharashtra Marriage Certificate ready for passport, visa, banking, and legal use.",
          tag: "Step 4 • Completed",
        },
      ],
      images: [
        { url: "/images/gateway-mumbai.jpg", alt: "Serving Mumbai with Trust" },
        { url: "/images/couple-hands.jpg", alt: "Married Couple Holding Hands" },
      ],
      imageLabel: "Serving Mumbai with Trust",
    },
    pan: {
      eyebrow: "Online PAN Card Process",
      heading: "From Online Form to Official Slip PDF",
      description:
        "Works seamlessly for both New PAN (Form 49A) and PAN Correction (CSF Form).",
      applicationLabel: "Start PAN Application",
      applicationHref: "/apply/pan",
      steps: [
        {
          step: "Step 1",
          title: "Select Service & Fill Details",
          description:
            "Choose New PAN or PAN Correction, select correction fields if updating, and enter Aadhaar & address details.",
        },
        {
          step: "Step 2",
          title: "Upload KYC Documents",
          description:
            "Upload Aadhaar Card, Passport Photograph, Signature, and existing PAN copy securely into our vault.",
        },
        {
          step: "Step 3",
          title: "Pay Online & Get Order ID",
          description:
            "Complete UPI / Card / NetBanking checkout and receive an instant automatic Order ID (JT-PAN-2026-XXXXXX).",
        },
        {
          step: "Step 4",
          title: "WhatsApp Alert & Slip PDF",
          description:
            "After Protean / UTIITSL filing, get an automatic WhatsApp alert and download your official PDF slip.",
        },
      ],
      statusHeading: "Live Tracking Status Milestones",
      statusLabel: "Authorized Protean (NSDL) & UTIITSL Processing",
      milestones: [
        { status: "1. Order Paid", detail: "Automatic Order ID generated & queued" },
        { status: "2. Under Verification", detail: "Admin checks Aadhaar, photo & signature" },
        { status: "3. Submitted to Provider", detail: "Filed via authorized Protean / UTIITSL portal" },
        { status: "4. Slip Ready (PDF)", detail: "Ack No. updated, PDF uploaded & WhatsApp sent" },
      ],
      trackLabel: "Track Existing Order",
      trackHref: "/track",
      documentsLabel: "View Required Documents",
      documentsHref: "#documents",
    },
    documents: {
      marriageHeading: "Marriage Certificate — Required Documents",
      marriageGroups: [
        {
          title: "Husband & Wife",
          subtitle: "Both Applicants Identity & Age Proof",
          items: [
            { document: "Aadhaar Card", note: "Original + clear photocopy of both partners" },
            { document: "PAN Card", note: "Required for identity & name verification" },
            { document: "School Leaving Certificate", note: "Or Birth Certificate / Passport for DOB proof" },
          ],
        },
        {
          title: "4 Witnesses",
          subtitle: "Mandatory Witness Verification",
          items: [
            { document: "Aadhaar Card Copy of All 4 Witnesses", note: "Clear front & back copies of all 4 adult witnesses" },
            { document: "Witness Sign-off at Appointment", note: "Witnesses appear briefly during registrar verification" },
            { document: "Pre-Check Available", note: "Share photos on WhatsApp before visiting Wadala" },
          ],
        },
        {
          title: "Additional Documents",
          subtitle: "Ceremony & Marriage Proof",
          items: [
            { document: "Nikah Nama / Religious Certificate", note: "Official proof of solemnized marriage" },
            { document: "Wedding Invitation Card", note: "Printed wedding card showing date & venue" },
            { document: "Passport Photos & Marriage Photo", note: "Recent joint ceremony photo for registration file" },
          ],
        },
      ],
      panEyebrow: "Online PAN Card Upload Checklist",
      panHeading: "Documents for New PAN & PAN Correction",
      panDescription: "Upload files in JPG, PNG, WebP, or PDF format (up to 5MB each) directly inside our online application wizard.",
      newPanActionLabel: "Apply New PAN",
      newPanActionHref: "/apply/pan?type=NEW_PAN",
      correctionActionLabel: "Apply PAN Correction",
      correctionActionHref: "/apply/pan?type=PAN_CORRECTION",
      newPanHeading: "New PAN Card (Form 49A)",
      newPanCount: "3 Required Files",
      newPanItems: [
        { title: "1. Aadhaar Card (Front & Back)", description: "Clear scan or combined PDF showing full 12-digit Aadhaar number, DOB, and address." },
        { title: "2. Recent Passport Photograph", description: "Clear front-facing color photograph against a light background (JPG/PNG)." },
        { title: "3. Applicant Signature", description: "Sign cleanly with black or blue ink on plain white paper and upload a cropped photo." },
      ],
      correctionHeading: "PAN Correction / Reprint (CSF)",
      correctionCount: "All New PAN Docs + Existing PAN",
      correctionItems: [
        "Aadhaar Card copy matching the corrected Name, DOB, or Address",
        "Recent Passport Size Photograph & clear Signature on white paper",
        "Existing 10-character PAN Number (mandatory in Step 1)",
        "Copy of Existing PAN Card / supporting proof (recommended)",
        "Select specific fields to update: Name, Father's Name, DOB, Gender, or Photo & Signature",
      ],
      privacyNote:
        "All uploaded KYC documents are stored in Janta Telecom's private vault and are accessible only to our authorized admin operator.",
      fileTypes: "JPG • PNG • WebP • PDF (Max 5MB)",
    },
    bottomCta: {
      heading: "Ready to Start Your Application?",
      description:
        "Apply online for PAN Card or message our Wadala team on WhatsApp for Marriage Certificate support.",
      whatsappLabel: "Chat on WhatsApp",
      whatsappHref: "https://wa.me/917977738559",
      phoneLabel: "7977738559",
      phoneHref: "tel:7977738559",
    },
  },
  about: {
    hero: {
      eyebrowPrefix: "About",
      brandName: "JANTA TELECOM",
      title: "Serving Mumbai with",
      accent: "Trust & Care",
      descriptionPrefix: "Located right at Wadala Station, BMC Market, Mumbai,",
      descriptionSuffix:
        "is your trusted documentation partner—helping couples obtain official Maharashtra Marriage Certificates and helping citizens apply online for New PAN Cards and PAN Corrections with complete transparency.",
      image: { url: "/images/gateway-mumbai.jpg", alt: "Gateway of India - Serving Mumbai with Trust" },
      imageAddress: "Wadala East, Mumbai - 400031",
      imageLabel: "Serving Mumbai with Trust",
      whatsappLabel: "Chat Now",
      whatsappHref: "https://wa.me/917977738559",
      actions: [
        { label: "Apply PAN Online", href: "/apply/pan" },
        { label: "Explore Services", href: "/services" },
        { label: "Wadala Office", href: "/contact" },
      ],
    },
    pillars: [
      { title: "Authorized PAN Filing", description: "Processed through authorized Protean (NSDL) & UTIITSL service portals." },
      { title: "Walk-In Mumbai Office", description: "Convenient Ground Floor desk right outside Wadala Station, BMC Market." },
      { title: "Digital Slip & Tracking", description: "Automatic Order ID, live tracking, WhatsApp alert & Customer PDF slip." },
      { title: "Transparent Pricing", description: "Clear upfront fees for Marriage Certificates and PAN applications." },
    ],
    highlights: {
      heading: "Why Choose\nJanta Telecom?",
      items: [
        { label: "Quick\nProcessing" },
        { label: "Verified\nProcess" },
        { label: "Expert\nAssistance" },
        { label: "End-to-End\nSupport" },
        { label: "Trusted\nService" },
      ],
    },
    eligibility: {
      heading: "Eligibility & Citizen Benefits",
      images: [
        { url: "/images/couple-hands.jpg", alt: "Married couple holding hands" },
        { url: "/images/marriage-desk.jpg", alt: "Janta Telecom Documentation Consultation" },
      ],
      applicantHeading: "Who Can Apply?",
      applicants: [
        "Married Couple (Husband & Wife) for Marriage Certificate",
        "Both Indian Citizens with valid Aadhaar & age proofs",
        "New PAN applicants & existing PAN holders needing corrections",
        "Minors, Firms, Companies & Trusts requiring entity PAN",
      ],
      applicantAction: { label: "Check Required Documents", href: "/process#documents" },
      benefitsHeading: "Key Benefits",
      benefits: [
        "Hassle-Free Process with zero guesswork",
        "Transparent Charges upfront with receipt",
        "Step-by-Step Guidance by experienced staff",
        "Time-Saving online uploads & WhatsApp updates",
      ],
      benefitsAction: { label: "Read Client Reviews", href: "/testimonials" },
    },
    bottomCta: {
      heading: "Visit Our Wadala Office or Message Us Anytime",
      description:
        "45, Ground Floor, Wadala Station, BMC Market, R A K Road, Wadala, Mumbai, Maharashtra, India - 400031",
      whatsappLabel: "Chat on WhatsApp",
      whatsappHref: "https://wa.me/917977738559",
      phoneLabel: "7977738559",
      phoneHref: "tel:7977738559",
    },
  },
  contact: {
    contactDetails: {
      brandName: "JANTA TELECOM",
      address:
        "45, Ground Floor, Wadala Station, BMC Market, R A K Road, Wadala, Mumbai, Maharashtra, India - 400031",
      phones: ["7977738559", "7021732804"],
      supportPhone: "7738372557",
      whatsappNumber: "917977738559",
      email: "jantatelecom4128@gmail.com",
      officeHours: "Mon – Sat: 10:00 AM – 8:30 PM",
      onlineHours: "Online PAN Portal: 24×7",
      mapsUrl:
        "https://www.google.com/maps/search/?api=1&query=45+Wadala+Station+BMC+Market+RAK+Road+Wadala+Mumbai+400031",
    },
    hero: {
      eyebrow: "Wadala Station Documentation Desk",
      title: "Contact & Visit",
      accent: "Janta Telecom",
      description:
        "Visit our Ground Floor desk right outside Wadala Station, BMC Market, Mumbai—or connect immediately via WhatsApp, phone, or our 24×7 Online PAN Portal.",
      image: { url: "/images/marriage-desk.jpg", alt: "Janta Telecom Wadala Office Consultation Desk" },
      imageLabel: "Walk-In Assistance",
      imageAddress: "Wadala East, Mumbai - 400031",
      portalLabel: "PAN Portal",
      portalHref: "/apply/pan",
      actions: [
        { label: "Chat on WhatsApp", href: "whatsapp" },
        { label: "Call", href: "phone" },
        { label: "Open Maps", href: "maps" },
      ],
    },
    cards: {
      officeTitle: "Our Office",
      phoneTitle: "Phone & WhatsApp",
      emailTitle: "Email Support",
      hoursTitle: "Office Timings",
      supportLabel: "Support",
    },
    inquiry: {
      eyebrow: "Quick Inquiry",
      heading: "Send a Message Directly to Our Desk",
      description:
        "Fill in your details below and open a pre-filled WhatsApp message straight to Janta Telecom.",
      supportEyebrow: "Authorized Documentation Centre",
      supportHeading: "Need Immediate Document Guidance?",
      supportDescription:
        "Reach us directly on WhatsApp for Marriage Certificate document pre-checks, fee tiers, or PAN Card order assistance.",
      whatsappLabel: "Chat on WhatsApp Now",
      supportPhoneLabel: "Support",
      mapsLabel: "Get Directions (Wadala Station)",
      portalLabel: "Open Online PAN Portal",
      nameLabel: "Your Full Name *",
      phoneLabel: "Mobile Number (10–15 digits) *",
      emailLabel: "Email Address",
      serviceLabel: "Service of Interest *",
      messageLabel: "How Can We Help You? *",
      namePlaceholder: "e.g. Amit Sharma",
      phonePlaceholder: "e.g. 9876543210",
      emailPlaceholder: "you@example.com",
      messagePlaceholder: "Write your query (e.g. Marriage year 2019, need document check or PAN correction help)...",
      submitLabel: "Send Inquiry on WhatsApp",
      savingLabel: "Saving enquiry…",
      successMessage: "Your enquiry has been saved.",
      formServiceOptions: [
        "Marriage Certificate",
        "New PAN Card (Form 49A)",
        "PAN Correction / Update (CSF)",
        "PAN Reprint / Minor / Company PAN",
        "Document Verification & Other Services",
      ],
    },
  },
};

export function isSitePageSlug(value: string): value is SitePageSlug {
  return value === "process" || value === "about" || value === "contact";
}

export function safeSiteHref(value: string, fallback = "#"): string {
  const href = value.trim();
  if (href.startsWith("#") || (href.startsWith("/") && !href.startsWith("//"))) return href;
  try {
    const url = new URL(href);
    if (["http:", "https:", "tel:", "mailto:"].includes(url.protocol)) return href;
  } catch {
    return fallback;
  }
  return fallback;
}

export function safeSiteImageUrl(value: string): string {
  const imageUrl = value.trim();
  if (imageUrl.startsWith("/") && !imageUrl.startsWith("//")) return imageUrl;
  try {
    const url = new URL(imageUrl);
    return url.protocol === "https:" || url.protocol === "http:" ? imageUrl : "";
  } catch {
    return "";
  }
}
