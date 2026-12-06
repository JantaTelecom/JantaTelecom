export type AppLang = "en" | "hi" | "ur";

export const LANG_LABELS: Record<AppLang, string> = {
  en: "English",
  hi: "हिन्दी",
  ur: "اردو",
};

export const UI_TRANSLATIONS: Record<
  AppLang,
  {
    portalTitle: string;
    portalSubtitle: string;
    applyNow: string;
    trackOrder: string;
    customerPortal: string;
    adminPortal: string;
    nikahHeading: string;
    nikahSub: string;
    husbandName: string;
    wifeName: string;
    nikahDate: string;
    nikahPlace: string;
    verifyTitle: string;
    verifySubtitle: string;
  }
> = {
  en: {
    portalTitle: "Janta Telecom — Digital Services Portal",
    portalSubtitle: "Apply online, upload documents, pay securely & download official PDFs.",
    applyNow: "Apply Online",
    trackOrder: "Track Order",
    customerPortal: "Customer Portal",
    adminPortal: "Admin Dashboard",
    nikahHeading: "Online Nikah Nama Application",
    nikahSub: "Custom Luxury Urdu / Hindi / English Nikah Nama with Unique QR Verification",
    husbandName: "Husband Full Name",
    wifeName: "Wife Full Name",
    nikahDate: "Date of Nikah",
    nikahPlace: "Place of Nikah",
    verifyTitle: "Online Nikah Nama Verification",
    verifySubtitle: "Privately issued document verification by Janta Telecom",
  },
  hi: {
    portalTitle: "जनता टेलीकॉम — डिजिटल सेवा पोर्टल",
    portalSubtitle: "ऑनलाइन आवेदन करें, दस्तावेज़ अपलोड करें, भुगतान करें और पीडीएफ डाउनलोड करें।",
    applyNow: "ऑनलाइन आवेदन करें",
    trackOrder: "ऑर्डर ट्रैक करें",
    customerPortal: "ग्राहक पोर्टल",
    adminPortal: "एडमिन डैशबोर्ड",
    nikahHeading: "ऑनलाइन निकाह नामा आवेदन",
    nikahSub: "यूनिक QR कोड वेरिफिकेशन के साथ हिंदी / उर्दू / अंग्रेजी निकाह नामा",
    husbandName: "पति का पूरा नाम",
    wifeName: "पत्नी का पूरा नाम",
    nikahDate: "निकाह की तारीख",
    nikahPlace: "निकाह का स्थान",
    verifyTitle: "ऑनलाइन निकाह नामा सत्यापन",
    verifySubtitle: "जनता टेलीकॉम द्वारा जारी दस्तावेज़ की ऑनलाइन जांच",
  },
  ur: {
    portalTitle: "جنتا ٹیلی کام — ڈیجیٹل سروسز پورٹل",
    portalSubtitle: "آن لائن درخواست دیں، دستاویزات اپ لوڈ کریں، ادائیگی کریں اور پی ڈی ایف ڈاؤن لوڈ کریں۔",
    applyNow: "آن لائن درخواست دیں",
    trackOrder: "آرڈر ٹریک کریں",
    customerPortal: "کسٹمر پورٹل",
    adminPortal: "ایڈمن ڈیش بورڈ",
    nikahHeading: "آن لائن نکاح نامہ درخواست",
    nikahSub: "منفرد کیو آر کوڈ تصدیق کے ساتھ اردو / ہندی / انگریزی نکاح نامہ",
    husbandName: "شوہر کا پورا نام",
    wifeName: "بیوی کا پورا نام",
    nikahDate: "نکاح کی تاریخ",
    nikahPlace: "نکاح کا مقام",
    verifyTitle: "آن لائن نکاح نامہ تصدیق",
    verifySubtitle: "جنتا ٹیلی کام کے جاری کردہ دستاویز کی آن لائن تصدیق",
  },
};
