export interface ModuleFieldSpec {
  key: string;
  label: string;
  type: "text" | "date" | "select" | "textarea";
  required?: boolean;
  placeholder?: string;
  options?: string[];
}

export interface ModuleUploadSpec {
  key: string;
  label: string;
  required?: boolean;
  hint: string;
  accept: string;
}

export interface DigitalServiceModule {
  slug: string;
  title: string;
  shortTitle: string;
  category: "Identity & Tax" | "Marriage & Civil" | "Business & Licences" | "Citizen Welfare";
  tagline: string;
  description: string;
  supportsQrVerification?: boolean;
  defaultSubServices: {
    key: string;
    name: string;
    price: number;
    timeline: string;
    description: string;
    id?: string;
    isActive?: boolean;
    displayOrder?: number;
  }[];
  requiredDocs: string[];
  formFields: ModuleFieldSpec[];
  uploadFields: ModuleUploadSpec[];
  processSteps: string[];
  complianceNote?: string;
}

export const DIGITAL_MODULES: DigitalServiceModule[] = [
  {
    slug: "pan-card",
    title: "PAN Card Services",
    shortTitle: "PAN Card",
    category: "Identity & Tax",
    tagline: "New PAN, Correction, Reprint, Minor & Entity PAN",
    description:
      "Complete online PAN Card application system with Aadhaar, Photo & Signature upload, online payment, automatic Order ID, authorized Protean/UTIITSL filing, PDF slip download & WhatsApp alerts.",
    defaultSubServices: [
      { key: "NEW_PAN", name: "New PAN Card (Form 49A)", price: 250, timeline: "3–5 Working Days", description: "Brand new PAN application for Indian citizens." },
      { key: "PAN_CORRECTION", name: "PAN Correction / Update (CSF)", price: 250, timeline: "5–7 Working Days", description: "Update Name, Father's Name, DOB, Gender, or Photo/Sign." },
      { key: "PAN_REPRINT", name: "PAN Reprint / Lost PAN", price: 200, timeline: "5–10 Working Days", description: "Order duplicate physical PAN card." },
      { key: "MINOR_PAN", name: "Minor PAN Card", price: 250, timeline: "5–7 Working Days", description: "PAN card for applicants under 18 years." },
      { key: "COMPANY_PAN", name: "Company / Trust / Firm PAN", price: 500, timeline: "5–10 Working Days", description: "PAN for Partnerships, LLPs, Companies & Trusts." },
    ],
    requiredDocs: [
      "Aadhaar Card (Front & Back)",
      "Recent Passport Size Photograph",
      "Applicant Signature on White Paper",
      "Existing PAN Number / Copy (for Correction & Reprint)",
    ],
    formFields: [],
    uploadFields: [],
    processSteps: [
      "Select New PAN or PAN Correction and fill details",
      "Upload Aadhaar, Photo & Signature and pay online",
      "Janta Telecom verifies & files via authorized Protean / UTIITSL portal",
      "Receive WhatsApp alert & download Acknowledgement Slip PDF",
    ],
  },
  {
    slug: "nikah-nama",
    title: "Nikah Nama Services",
    shortTitle: "Nikah Nama",
    category: "Marriage & Civil",
    tagline: "Custom Luxury Urdu / Hindi / English Nikah Nama + Unique QR Verification",
    description:
      "Computer-typed luxury Nikah Nama certificates in English, Hindi, and Urdu with Husband & Wife photographs, old handwritten Nikah Nama digitization, PDF download, and a unique QR code linked to Janta Telecom's online verification page.",
    supportsQrVerification: true,
    defaultSubServices: [
      { key: "TYPED_NIKAH", name: "Basic Nikah Nama", price: 499, timeline: "2–3 Working Days", description: "Clean typed Nikah Nama in English or Hindi." },
      { key: "OLD_NIKAH_DIGITIZE", name: "Standard Nikah Nama", price: 799, timeline: "2–4 Working Days", description: "Typed format with old handwritten Nikah Nama digitization." },
      { key: "TRILINGUAL_NIKAH", name: "Advance Nikah Nama", price: 1499, timeline: "2–3 Working Days", description: "Premium trilingual design with photos and QR verification." },
    ],
    requiredDocs: [
      "Husband Passport Size Photograph",
      "Wife Passport Size Photograph",
      "Husband Aadhaar / ID Proof",
      "Wife Aadhaar / ID Proof",
      "Old Handwritten Nikah Nama Copy (if available)",
      "Witness Details & Supporting Proof",
    ],
    formFields: [
      { key: "husbandName", label: "Husband Full Name", type: "text", required: true, placeholder: "Full name of Groom" },
      { key: "husbandFatherName", label: "Husband Father's Name", type: "text", required: true, placeholder: "Father's full name" },
      { key: "wifeName", label: "Wife Full Name", type: "text", required: true, placeholder: "Full name of Bride" },
      { key: "wifeFatherName", label: "Wife Father's Name", type: "text", required: true, placeholder: "Father's full name" },
      { key: "nikahDate", label: "Date of Nikah", type: "date", required: true },
      { key: "nikahPlace", label: "Place of Nikah (Masjid / Hall / City)", type: "text", required: true, placeholder: "e.g. Wadala, Mumbai" },
      { key: "languageFormat", label: "Nikah Nama Language Format", type: "select", required: true, options: ["English + Hindi + Urdu", "English Only", "English + Urdu", "English + Hindi"] },
      { key: "designTheme", label: "Nikah Nama Design Theme", type: "select", required: true, options: ["Rustic Green Luxury (Framora)", "Emerald & Gold Classic", "Royal Ivory Islamic Frame"] },
      { key: "witnessDetails", label: "Witness Details (Names / Qazi Name)", type: "textarea", placeholder: "Optional witness & Qazi details" },
      { key: "address", label: "Residential Address", type: "textarea", required: true, placeholder: "Complete address for certificate" },
    ],
    uploadFields: [
      { key: "husbandPhoto", label: "Husband Photo *", required: true, hint: "Clear front photo (JPG/PNG)", accept: "image/*" },
      { key: "wifePhoto", label: "Wife Photo *", required: true, hint: "Clear front photo (JPG/PNG)", accept: "image/*" },
      { key: "husbandId", label: "Husband Aadhaar / ID Proof *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "wifeId", label: "Wife Aadhaar / ID Proof *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "oldNikahCopy", label: "Old Handwritten Nikah Nama (Optional)", required: false, hint: "PDF or clear photo", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Enter Husband, Wife, Fathers, Nikah Date/Place & select Language/Design",
      "Upload couple photos, Aadhaar proofs & optional old Nikah Nama",
      "Admin prepares computer-typed luxury Nikah Nama PDF & generates unique QR",
      "Download PDF from Customer Portal & verify anytime via QR scan",
    ],
    complianceNote:
      "Note: Online QR verification confirms a privately issued Janta Telecom typed Nikah Nama document record and is not a government civil registry.",
  },
  {
    slug: "marriage-certificate",
    title: "Marriage Certificate",
    shortTitle: "Marriage Certificate",
    category: "Marriage & Civil",
    tagline: "New & Old Marriage Registration + BMC / Sub-Registrar Guidance",
    description:
      "Official Maharashtra Government Marriage Certificate application, pre-verification of husband, wife & 4 witness documents, and Sub-Registrar appointment assistance.",
    defaultSubServices: [
      { key: "MC_2018_ONWARDS", name: "Marriage Certificate (2018 onwards)", price: 3000, timeline: "5–10 Working Days", description: "Standard registration for marriages from 2018 onwards." },
      { key: "MC_2010_2017", name: "Marriage Certificate (2010 – 2017)", price: 5000, timeline: "7–14 Working Days", description: "Registration support for 2010–2017 marriages." },
      { key: "MC_BEFORE_2010", name: "Marriage Certificate (Before 2010)", price: 8000, timeline: "10–18 Working Days", description: "Old marriage documentation & registration support." },
      { key: "MC_APPOINTMENT", name: "Document Pre-Check & Appointment Support", price: 1000, timeline: "1–2 Working Days", description: "Pre-verification and slot scheduling assistance." },
    ],
    requiredDocs: [
      "Husband & Wife: Aadhaar Card, PAN Card, School Leaving Certificate",
      "4 Witnesses: Aadhaar Card copy of all 4 witnesses",
      "Nikah Nama / Religious Marriage Proof",
      "Wedding Invitation Card & Joint Marriage Photo",
    ],
    formFields: [
      { key: "husbandName", label: "Husband Full Name", type: "text", required: true },
      { key: "wifeName", label: "Wife Full Name", type: "text", required: true },
      { key: "marriageDate", label: "Date of Marriage", type: "date", required: true },
      { key: "marriagePlace", label: "Place of Marriage", type: "text", required: true },
      { key: "witnessNames", label: "4 Witnesses Names", type: "textarea", required: true, placeholder: "Enter names of 4 adult witnesses" },
      { key: "address", label: "Current Mumbai / Residential Address", type: "textarea", required: true },
    ],
    uploadFields: [
      { key: "husbandDocs", label: "Husband Aadhaar + PAN + LC *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "wifeDocs", label: "Wife Aadhaar + PAN + LC *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "witnessIds", label: "4 Witnesses Aadhaar Copies *", required: true, hint: "Combined PDF or photo", accept: "image/*,application/pdf" },
      { key: "marriageProof", label: "Nikah Nama & Wedding Card", required: false, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Submit couple & 4 witness details with documents online",
      "Wadala team pre-verifies all proofs & schedules appointment",
      "Appear for registration submission with complete guidance",
      "Receive official Government of Maharashtra Marriage Certificate",
    ],
  },
  {
    slug: "aadhaar",
    title: "Aadhaar Services",
    shortTitle: "Aadhaar Services",
    category: "Identity & Tax",
    tagline: "Aadhaar PVC Card, Print & Authorized Aadhaar Assistance",
    description:
      "Authorized Aadhaar PVC card order assistance, digital Aadhaar print support, address/document update guidance, and tracking.",
    defaultSubServices: [
      { key: "AADHAAR_PVC", name: "Aadhaar PVC Card Order Assistance", price: 150, timeline: "5–10 Working Days", description: "Durable UIDAI PVC Aadhaar card ordering support." },
      { key: "AADHAAR_PRINT", name: "Aadhaar Print / Download Assistance", price: 100, timeline: "Same Day", description: "Masked or regular Aadhaar PDF & print support." },
      { key: "AADHAAR_UPDATE_HELP", name: "Aadhaar Address Change", price: 500, timeline: "2–5 Working Days", description: "Address update form and supporting document assistance." },
    ],
    requiredDocs: [
      "12-Digit Aadhaar Number or Enrolment ID",
      "Linked Mobile Number / Supporting Address Proof",
    ],
    formFields: [
      { key: "aadhaarNumber", label: "Aadhaar Number (12 Digits)", type: "text", required: true, placeholder: "1234 5678 9012" },
      { key: "serviceDetails", label: "Update / Print Request Details", type: "textarea", required: true, placeholder: "Describe PVC delivery address or update requirement" },
    ],
    uploadFields: [
      { key: "aadhaarCopy", label: "Existing Aadhaar / Enrolment Slip *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "supportingProof", label: "Supporting Proof (If Update)", required: false, hint: "Address / ID proof", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Enter Aadhaar request details & upload supporting proof",
      "Complete payment and receive automatic Order ID",
      "Team processes through authorized UIDAI channels",
      "Receive confirmation receipt / PDF on portal & WhatsApp",
    ],
    complianceNote:
      "Aadhaar services are strictly limited to authorized UIDAI facilitation, PVC order assistance, and document guidance.",
  },
  {
    slug: "voter-id",
    title: "Voter ID Services",
    shortTitle: "Voter ID",
    category: "Identity & Tax",
    tagline: "New Voter ID, Correction, Address Change & Download",
    description:
      "Online Voter ID (EPIC) registration (Form 6), correction & address shifting (Form 8), and e-EPIC download assistance.",
    defaultSubServices: [
      { key: "NEW_VOTER", name: "Voter ID Application", price: 300, timeline: "7–15 Working Days", description: "First-time voter enrolment and application filing." },
      { key: "VOTER_CORRECTION", name: "Voter ID Correction (Form 8)", price: 300, timeline: "7–15 Working Days", description: "Correct Name, DOB, Photo, or Relative details." },
      { key: "VOTER_ADDRESS", name: "Constituency / Address Change", price: 300, timeline: "7–15 Working Days", description: "Transfer or update residential address." },
      { key: "VOTER_DOWNLOAD", name: "e-EPIC Download Assistance", price: 300, timeline: "Same Day", description: "Digital Voter ID PDF download support." },
    ],
    requiredDocs: [
      "Aadhaar Card / Age & Address Proof",
      "Passport Size Photograph",
      "Existing EPIC Number (for Correction / Download)",
    ],
    formFields: [
      { key: "epicNumber", label: "Existing EPIC / Voter ID (If Correction)", type: "text", placeholder: "Optional for new voter" },
      { key: "constituency", label: "Assembly Constituency / Area", type: "text", required: true, placeholder: "e.g. Wadala, Mumbai" },
      { key: "address", label: "Residential Address", type: "textarea", required: true },
    ],
    uploadFields: [
      { key: "idProof", label: "Aadhaar / Age & Address Proof *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "photo", label: "Passport Size Photo *", required: true, hint: "JPG or PNG", accept: "image/*" },
    ],
    processSteps: [
      "Submit personal & constituency details with photo and Aadhaar",
      "Pay online and receive Order ID",
      "Filed via authorized Election Commission portal",
      "Track reference number and download receipt/e-EPIC",
    ],
  },
  {
    slug: "e-shram",
    title: "e-Shram Card",
    shortTitle: "e-Shram Card",
    category: "Citizen Welfare",
    tagline: "New e-Shram Registration, Correction & Card Download",
    description:
      "Quick e-Shram UAN card registration for unorganised workers, occupation/bank correction, and instant PDF card download.",
    defaultSubServices: [
      { key: "NEW_ESHRAM", name: "New e-Shram Card Application", price: 200, timeline: "1–2 Working Days", description: "Register and generate UAN card." },
      { key: "ESHRAM_CORRECTION", name: "e-Shram Profile Correction", price: 200, timeline: "1–2 Working Days", description: "Update bank, occupation, or address." },
      { key: "ESHRAM_DOWNLOAD", name: "Existing e-Shram Card PDF", price: 200, timeline: "Same Day", description: "Retrieve and download e-Shram PDF." },
    ],
    requiredDocs: ["Aadhaar Card", "Bank Passbook / IFSC Details", "Nominee Details"],
    formFields: [
      { key: "occupation", label: "Primary Occupation / Skill", type: "text", required: true, placeholder: "e.g. Driver, Tailor, Electrician" },
      { key: "bankDetails", label: "Bank Account & IFSC", type: "text", required: true },
      { key: "nomineeName", label: "Nominee Name & Relation", type: "text", required: true },
    ],
    uploadFields: [
      { key: "aadhaarDoc", label: "Aadhaar Card *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "bankDoc", label: "Bank Passbook Front Page *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Enter occupation, bank & nominee details",
      "Upload Aadhaar & passbook and pay online",
      "Admin files e-Shram registration",
      "Download UAN Card PDF from Customer Portal",
    ],
  },
  {
    slug: "udyam",
    title: "Udyam Registration",
    shortTitle: "Udyam MSME",
    category: "Business & Licences",
    tagline: "New MSME Udyam Certificate, Correction & Download",
    description:
      "Official MSME / Udyam Registration for shops, freelancers, traders, and manufacturers with NIC activity selection and certificate PDF.",
    defaultSubServices: [
      { key: "NEW_UDYAM", name: "New Udyam MSME Registration", price: 500, timeline: "1–3 Working Days", description: "Complete MSME registration & Udyam certificate." },
      { key: "UDYAM_CORRECTION", name: "Udyam Certificate Update", price: 400, timeline: "1–3 Working Days", description: "Update business name, activities, or turnover." },
      { key: "UDYAM_DOWNLOAD", name: "Udyam Certificate Download", price: 150, timeline: "Same Day", description: "Retrieve Udyam certificate PDF." },
    ],
    requiredDocs: ["Proprietor Aadhaar & PAN Card", "Business Name, Activity & Bank Details"],
    formFields: [
      { key: "businessName", label: "Enterprise / Shop Name", type: "text", required: true },
      { key: "organisationType", label: "Organisation Type", type: "select", required: true, options: ["Proprietorship", "Partnership", "Private Limited", "LLP", "Trust"] },
      { key: "businessActivity", label: "Major Activity & Products/Services", type: "textarea", required: true },
      { key: "panNumber", label: "PAN Number", type: "text", required: true },
    ],
    uploadFields: [
      { key: "aadhaarDoc", label: "Applicant Aadhaar Card *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "panDoc", label: "Applicant / Entity PAN Card *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Provide shop/enterprise name, PAN & activity details",
      "Upload Aadhaar & PAN and pay online",
      "Filed on Udyam MSME portal",
      "Download Udyam Certificate PDF from your account",
    ],
  },
  {
    slug: "gumasta",
    title: "Gumasta Licence (Mumbai)",
    shortTitle: "Gumasta Licence",
    category: "Business & Licences",
    tagline: "Maharashtra Shop & Establishment Licence (New / Renewal / Update)",
    description:
      "Fast Maharashtra Shops & Establishments (Gumasta) Licence for Mumbai shops, offices, salons, and online businesses.",
    defaultSubServices: [
      { key: "NEW_GUMASTA", name: "Gumasta Online", price: 500, timeline: "3–7 Working Days", description: "Shop Act registration for Mumbai businesses." },
      { key: "GUMASTA_RENEWAL", name: "Gumasta Renewal / Intimation", price: 500, timeline: "3–5 Working Days", description: "Annual renewal or employee count update." },
      { key: "GUMASTA_CORRECTION", name: "Gumasta Correction / Address Change", price: 500, timeline: "3–7 Working Days", description: "Modify owner, shop name, or address." },
    ],
    requiredDocs: [
      "Owner Aadhaar & PAN Card",
      "Shop Photo with Marathi & English Nameboard",
      "Rent Agreement / Electricity Bill / Ownership Proof",
    ],
    formFields: [
      { key: "shopName", label: "Shop / Business Name", type: "text", required: true },
      { key: "natureOfBusiness", label: "Nature of Business", type: "text", required: true, placeholder: "e.g. Telecom, Garments, Consultancy" },
      { key: "employeeCount", label: "Number of Employees", type: "text", required: true, placeholder: "e.g. 0 to 9" },
      { key: "shopAddress", label: "Complete Shop Address", type: "textarea", required: true },
    ],
    uploadFields: [
      { key: "ownerKyc", label: "Owner Aadhaar & PAN *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "shopPhoto", label: "Shop Front Photo with Signboard *", required: true, hint: "JPG or PNG", accept: "image/*" },
      { key: "premisesProof", label: "Rent Agreement / Electricity Bill *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Fill shop details & upload KYC + shop board photo",
      "Pay online and receive tracking Order ID",
      "Filed on Maharashtra Labour Dept. portal",
      "Download Gumasta Licence PDF & get WhatsApp alert",
    ],
  },
  {
    slug: "pcc",
    title: "Police Clearance Certificate (PCC)",
    shortTitle: "Police Clearance",
    category: "Citizen Welfare",
    tagline: "PCC Application for Employment, Passport & Visa",
    description:
      "Complete Police Clearance Certificate application, document formatting, and appointment guidance for employment, overseas visa, and immigration.",
    defaultSubServices: [
      { key: "NEW_PCC", name: "Police Verification", price: 500, timeline: "7–15 Working Days", description: "Complete police verification filing and appointment guidance." },
      { key: "PCC_RENEWAL", name: "PCC Appointment & Document Check", price: 500, timeline: "3–7 Working Days", description: "Verification and scheduling assistance." },
    ],
    requiredDocs: ["Passport Copy (if overseas)", "Aadhaar Card & Local Address Proof", "Passport Size Photo"],
    formFields: [
      { key: "pccPurpose", label: "Purpose of PCC", type: "select", required: true, options: ["Employment (India)", "Overseas Employment / Visa", "Immigration / PR", "Other"] },
      { key: "passportNumber", label: "Passport Number (If applicable)", type: "text" },
      { key: "address", label: "Current Police Station Jurisdiction Address", type: "textarea", required: true },
    ],
    uploadFields: [
      { key: "idProof", label: "Aadhaar / Address Proof *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "passportCopy", label: "Passport Front & Back (If Visa/Abroad)", required: false, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "photo", label: "Passport Photo *", required: true, hint: "JPG or PNG", accept: "image/*" },
    ],
    processSteps: [
      "Select PCC purpose & fill residential details",
      "Upload ID, photo & passport copy",
      "Admin submits PCC & shares appointment details",
      "Download PCC certificate PDF once issued",
    ],
  },
  {
    slug: "gazette",
    title: "Gazette Name Change",
    shortTitle: "Gazette Services",
    category: "Marriage & Civil",
    tagline: "Maharashtra State Gazette Name & Surname Change",
    description:
      "End-to-end Maharashtra Government Gazette filing for full name change, marriage surname change, or spelling correction across documents.",
    defaultSubServices: [
      { key: "GAZETTE_NAME_CHANGE", name: "Gazette Application", price: 1200, timeline: "15–30 Working Days", description: "Complete Gazette affidavit, form and online submission." },
      { key: "GAZETTE_FULL", name: "Full Name / Religion / DOB Gazette", price: 1200, timeline: "20–35 Working Days", description: "Comprehensive Gazette publication support." },
    ],
    requiredDocs: ["Aadhaar Card & PAN Card", "Affidavit / Marriage Certificate (if surname change)", "2 Passport Size Photographs"],
    formFields: [
      { key: "oldName", label: "Existing / Old Full Name", type: "text", required: true },
      { key: "newName", label: "New / Desired Full Name", type: "text", required: true },
      { key: "reason", label: "Reason for Name Change", type: "text", required: true, placeholder: "e.g. Post-marriage surname change / spelling fix" },
    ],
    uploadFields: [
      { key: "idProof", label: "Aadhaar & PAN Card *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "supportingDoc", label: "Affidavit / Marriage Proof", required: false, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "photo", label: "Passport Photo *", required: true, hint: "JPG or PNG", accept: "image/*" },
    ],
    processSteps: [
      "Submit old & new name with reason and ID proof",
      "Admin drafts Gazette proforma & verification",
      "Filed on Maharashtra e-Gazette portal",
      "Download official published Gazette PDF",
    ],
  },
  {
    slug: "ayushman",
    title: "Ayushman Card / ABHA",
    shortTitle: "Ayushman / ABHA",
    category: "Citizen Welfare",
    tagline: "ABHA Health ID Creation, Download & Ayushman Assistance",
    description:
      "Create your 14-digit ABHA (Ayushman Bharat Health Account) ID, link records, and check/download Ayushman PM-JAY health cards.",
    defaultSubServices: [
      { key: "NEW_ABHA", name: "Ayushman ID Application", price: 300, timeline: "Same Day – 1 Day", description: "Create ABHA number and downloadable card." },
      { key: "ABHA_DOWNLOAD", name: "Ayushman ID Download Assistance", price: 300, timeline: "Same Day", description: "Retrieve existing ABHA PDF." },
      { key: "AYUSHMAN_HELP", name: "Ayushman PM-JAY Card Assistance", price: 300, timeline: "1–3 Working Days", description: "Eligibility check and e-KYC card support." },
    ],
    requiredDocs: ["Aadhaar Card", "Mobile Number linked to Aadhaar", "Ration Card (for PM-JAY check)"],
    formFields: [
      { key: "aadhaarNumber", label: "Aadhaar Number", type: "text", required: true },
      { key: "familyDetails", label: "Ration Card / Family Details (Optional)", type: "text" },
    ],
    uploadFields: [
      { key: "aadhaarDoc", label: "Aadhaar Card *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "rationDoc", label: "Ration Card (If PM-JAY)", required: false, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Submit Aadhaar & family details",
      "Pay online and receive Order ID",
      "Processed through official ABHA / PM-JAY portal",
      "Download your Health Card PDF from Customer Portal",
    ],
  },
  {
    slug: "fssai",
    title: "FSSAI Food Licence",
    shortTitle: "FSSAI Licence",
    category: "Business & Licences",
    tagline: "Basic Registration, Renewal & State Food Licence",
    description:
      "FSSAI Food Safety registration & renewal for restaurants, cloud kitchens, tiffin services, bakeries, grocery stores, and food traders.",
    defaultSubServices: [
      { key: "FSSAI_BASIC", name: "FSSAI Licence — 1 Year", price: 1500, timeline: "5–10 Working Days", description: "Basic FoSCoS registration for one year." },
      { key: "FSSAI_5_YEAR", name: "FSSAI Licence — 5 Years", price: 2500, timeline: "5–10 Working Days", description: "Basic FoSCoS registration for five years." },
      { key: "FSSAI_RENEWAL", name: "FSSAI Renewal / Modification", price: 1200, timeline: "5–10 Working Days", description: "Renew existing FSSAI certificate." },
      { key: "FSSAI_STATE", name: "FSSAI State Licence Assistance", price: 3500, timeline: "15–30 Working Days", description: "State licence documentation & filing." },
    ],
    requiredDocs: ["Owner Aadhaar, PAN & Photo", "Shop Address Proof / Rent Agreement", "Food Business Category Details"],
    formFields: [
      { key: "businessName", label: "Food Business / Kitchen Name", type: "text", required: true },
      { key: "foodCategory", label: "Food Category (Restaurant, Dairy, Bakery, Retail, etc.)", type: "text", required: true },
      { key: "tenureYears", label: "Licence Tenure", type: "select", required: true, options: ["1 Year", "5 Years"] },
      { key: "shopAddress", label: "Business Premises Address", type: "textarea", required: true },
    ],
    uploadFields: [
      { key: "ownerKyc", label: "Owner Aadhaar & PAN *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "photo", label: "Owner Passport Photo *", required: true, hint: "JPG or PNG", accept: "image/*" },
      { key: "premisesProof", label: "Shop Rent Agreement / Electricity Bill *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Enter food business & tenure details",
      "Upload KYC & premises proof and pay online",
      "Filed on official FoSCoS FSSAI portal",
      "Download 14-digit FSSAI Certificate PDF",
    ],
  },
  {
    slug: "driving-licence",
    title: "Driving Licence Assistance",
    shortTitle: "Driving Licence",
    category: "Citizen Welfare",
    tagline: "Learning Licence, Permanent DL, Renewal & Correction",
    description:
      "Sarathi Parivahan application assistance for Learning Licence (LL), New Driving Licence (DL), Renewal, Address Change, and Smart Card support.",
    defaultSubServices: [
      { key: "NEW_LL", name: "Learning Licence (LL) Assistance", price: 5500, timeline: "3–7 Working Days", description: "Online LL application and slot guidance." },
      { key: "NEW_DL", name: "Permanent Driving Licence Assistance", price: 5500, timeline: "7–15 Working Days", description: "DL application and RTO test slot assistance." },
      { key: "DL_RENEWAL", name: "DL Renewal / Address / Correction", price: 5500, timeline: "7–14 Working Days", description: "Renew expired DL or update details." },
    ],
    requiredDocs: ["Aadhaar Card & Age Proof", "Passport Size Photo & Signature", "Learning Licence / Existing DL (if renewal)"],
    formFields: [
      { key: "vehicleClass", label: "Vehicle Class", type: "select", required: true, options: ["MCWG (Two Wheeler with Gear)", "LMV (Car)", "MCWG + LMV (Both)"] },
      { key: "rtoLocation", label: "Preferred RTO (e.g. Wadala MH-03 / Tardeo MH-01)", type: "text", required: true, placeholder: "MH-03 Wadala / East Suburbs" },
      { key: "existingDl", label: "Existing LL / DL Number (If applicable)", type: "text" },
    ],
    uploadFields: [
      { key: "idProof", label: "Aadhaar & Age Proof *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
      { key: "photo", label: "Passport Photo & Signature *", required: true, hint: "JPG or PNG", accept: "image/*" },
      { key: "oldDl", label: "Existing LL / DL Copy (If any)", required: false, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Choose vehicle class & RTO location",
      "Upload Aadhaar, photo & signature",
      "Admin prepares Parivahan application & slot",
      "Download acknowledgement & track RTO status",
    ],
  },
  {
    slug: "ration-card",
    title: "Ration Card Services",
    shortTitle: "Ration Card",
    category: "Citizen Welfare",
    tagline: "New Ration Card, Name Add/Remove, Address Change & PVC",
    description:
      "Complete Ration Card assistance for new applications, adding newborn/spouse names, removing names, address transfer, Aadhaar seeding & PVC Ration Card.",
    defaultSubServices: [
      { key: "NEW_RATION", name: "New Ration Card Assistance", price: 800, timeline: "15–30 Working Days", description: "New family ration card application support." },
      { key: "RATION_MEMBER", name: "Name Addition / Removal", price: 400, timeline: "7–15 Working Days", description: "Add or remove family members." },
      { key: "RATION_ADDRESS", name: "Address Change / Transfer", price: 500, timeline: "10–20 Working Days", description: "Update ration card address." },
      { key: "RATION_PVC", name: "PVC Ration Card & Aadhaar Linking", price: 200, timeline: "3–7 Working Days", description: "Aadhaar seeding & PVC card print." },
    ],
    requiredDocs: ["Head of Family Aadhaar & Photo", "All Members Aadhaar Cards", "Address Proof / Old Ration Card"],
    formFields: [
      { key: "rationCardNo", label: "Existing Ration Card No. (If any)", type: "text" },
      { key: "headOfFamily", label: "Head of Family Full Name", type: "text", required: true },
      { key: "memberDetails", label: "Member Names / Change Details", type: "textarea", required: true },
    ],
    uploadFields: [
      { key: "familyAadhaar", label: "Family Aadhaar Cards *", required: true, hint: "Combined PDF or photo", accept: "image/*,application/pdf" },
      { key: "addressProof", label: "Address Proof / Old Ration Card *", required: true, hint: "PDF or Image", accept: "image/*,application/pdf" },
    ],
    processSteps: [
      "Enter family & ration card details",
      "Upload member Aadhaar & address proof",
      "Processed through Maharashtra PDS portal",
      "Track status & download confirmation/card PDF",
    ],
  },
];

export function getDigitalModuleBySlug(slug: string): DigitalServiceModule | undefined {
  return DIGITAL_MODULES.find((m) => m.slug === slug);
}
