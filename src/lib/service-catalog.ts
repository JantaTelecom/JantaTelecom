import type { ServiceCatalogEntry } from "./types";

export interface ServiceCardConfig {
  slug: string;
  serviceKey: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  featured?: boolean;
  extraServiceKey?: string;
}

export interface ServiceCardData extends ServiceCardConfig {
  priceLabel: string;
  price: number;
  extraPrice?: number;
}

export const HOMEPAGE_SERVICE_CARDS: ServiceCardConfig[] = [
  {
    slug: "voter-id",
    serviceKey: "NEW_VOTER",
    title: "Voter ID Application",
    description: "New voter enrolment, correction and e-EPIC assistance.",
    category: "Identity",
    icon: "vote",
    featured: true,
  },
  {
    slug: "driving-licence",
    serviceKey: "NEW_DL",
    title: "Driving Licence",
    description: "Learning, permanent licence and RTO application guidance.",
    category: "Transport",
    icon: "car",
    featured: true,
  },
  {
    slug: "e-shram",
    serviceKey: "NEW_ESHRAM",
    title: "e-Shram Card",
    description: "UAN registration, profile updates and card downloads.",
    category: "Welfare",
    icon: "users",
    featured: true,
  },
  {
    slug: "ayushman",
    serviceKey: "NEW_ABHA",
    title: "Ayushman ID",
    description: "ABHA creation, PM-JAY assistance and digital downloads.",
    category: "Health",
    icon: "health",
    featured: true,
  },
  {
    slug: "aadhaar",
    serviceKey: "AADHAAR_UPDATE_HELP",
    title: "Aadhaar Address Change",
    description: "Address update form and supporting proof assistance.",
    category: "Identity",
    icon: "shield",
    featured: true,
  },
  {
    slug: "pcc",
    serviceKey: "NEW_PCC",
    title: "Police Verification",
    description: "PCC filing, document checks and appointment guidance.",
    category: "Verification",
    icon: "badge",
    featured: true,
  },
  {
    slug: "udyam",
    serviceKey: "NEW_UDYAM",
    title: "Udyam Aadhaar",
    description: "MSME registration, certificate update and download support.",
    category: "Business",
    icon: "business",
  },
  {
    slug: "gumasta",
    serviceKey: "NEW_GUMASTA",
    title: "Gumasta Online",
    description: "Shop Act registration and business update assistance.",
    category: "Business",
    icon: "store",
  },
  {
    slug: "fssai",
    serviceKey: "FSSAI_BASIC",
    extraServiceKey: "FSSAI_5_YEAR",
    title: "FSSAI Licence",
    description: "Food business registration for one-year or five-year terms.",
    category: "Business",
    icon: "food",
  },
  {
    slug: "gazette",
    serviceKey: "GAZETTE_NAME_CHANGE",
    title: "Gazette",
    description: "Name, surname, religion and date-of-birth publication support.",
    category: "Documentation",
    icon: "document",
  },
  {
    slug: "marriage-certificate",
    serviceKey: "MC_2018_ONWARDS",
    title: "Marriage Certificate",
    description: "Complete Maharashtra registration support from document check to appointment.",
    category: "Marriage & civil",
    icon: "marriage",
  },
];

export function getServiceCardData(
  catalog: ServiceCatalogEntry[],
  config: ServiceCardConfig
): ServiceCardData {
  const item = catalog.find((entry) => entry.subServiceKey === config.serviceKey);
  const extraItem = config.extraServiceKey
    ? catalog.find((entry) => entry.subServiceKey === config.extraServiceKey)
    : undefined;
  const price = item?.price ?? 0;
  const extraPrice = extraItem?.price;

  let priceLabel = `From ₹${price.toLocaleString("en-IN")}`;
  if (config.slug === "fssai" && extraPrice !== undefined) {
    priceLabel = `₹${price.toLocaleString("en-IN")} / 1 yr; ₹${extraPrice.toLocaleString("en-IN")} / 5 yrs`;
  }

  return { ...config, price, extraPrice, priceLabel };
}

export function getNikahPackages(catalog: ServiceCatalogEntry[]): ServiceCatalogEntry[] {
  const keys = ["TYPED_NIKAH", "OLD_NIKAH_DIGITIZE", "TRILINGUAL_NIKAH"];
  return keys
    .map((key) => catalog.find((entry) => entry.subServiceKey === key))
    .filter((entry): entry is ServiceCatalogEntry => Boolean(entry));
}
