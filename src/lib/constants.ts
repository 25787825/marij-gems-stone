export const STORE_NAME = "Marij Gems Stones";
export const STORE_TAGLINE = "Certified Natural Gemstones • Private Vault & Daily Listings";
export const STORE_PHONE = "0344-5367494";
export const STORE_PHONE_INTL = "+923445367494";
export const STORE_WHATSAPP_NUMBER = "923445367494";
export const STORE_EMAIL = "info@marijgems.com";
export const STORE_LOCATION = "Peshawar & Islamabad • Worldwide Insured Dispatch";

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encoded}`;
}

export const GEM_TYPES = [
  "Emerald",
  "Ruby",
  "Sapphire",
  "Diamond",
  "Aquamarine",
  "Tourmaline",
  "Topaz",
  "Garnet",
  "Amethyst",
  "Opal",
  "Peridot",
  "Tanzanite",
  "Spinel",
  "Pearl",
  "Turquoise",
  "Lapis Lazuli",
  "Morganite",
  "Alexandrite",
  "Zircon",
  "Jade",
  "Citrine",
  "Onyx",
  "Other",
] as const;

export const GEM_CUTS = [
  "Emerald Cut",
  "Cushion",
  "Oval",
  "Round Brilliant",
  "Pear",
  "Marquise",
  "Princess",
  "Asscher",
  "Radiant",
  "Cabochon",
  "Heart",
  "Trillion",
  "Baguette",
  "Rough / Specimen",
] as const;

export const GEM_CLARITIES = [
  "FL / IF (Flawless)",
  "VVS1",
  "VVS2",
  "VS1",
  "VS2",
  "SI1",
  "SI2",
  "Eye Clean",
  "Slightly Included",
  "Translucent",
  "Opaque",
] as const;

export const GEM_ORIGINS = [
  "Swat Valley",
  "Panjshir",
  "Skardu / Gilgit",
  "Kashmir",
  "Burma / Myanmar",
  "Ceylon / Sri Lanka",
  "Colombia",
  "Zambia",
  "Madagascar",
  "Brazil",
  "Tanzania",
  "Afghanistan",
  "Australia",
  "Ethiopia",
  "Other",
] as const;

export const GEM_TREATMENTS = [
  "Unheated / Untreated",
  "Minor Oil (Emerald)",
  "Heated Only",
  "No Indication of Thermal Treatment",
  "Natural Unenhanced",
  "Other",
] as const;

export const GEM_CERTIFICATIONS = [
  "GIA",
  "GRS",
  "IGI",
  "AGL",
  "SSEF",
  "Local Gem Lab",
  "Uncertified",
] as const;

export const GEM_STATUSES = ["available", "reserved", "sold"] as const;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const PAYMENT_STATUSES = ["pending", "verified", "paid", "refunded"] as const;

export const BOOKING_TYPES = [
  {
    id: "private_viewing",
    label: "Private Showroom Viewing",
    description: "Inspect selected gemstones in person with our master gemologist.",
  },
  {
    id: "video_inspection",
    label: "Live Video Inspection",
    description: "HD macro video & daylight inspection over WhatsApp or Zoom.",
  },
  {
    id: "reserve_hold",
    label: "Reserve & Hold Stone",
    description: "Place a priority hold on a one-of-a-kind stone while finalizing.",
  },
  {
    id: "custom_sourcing",
    label: "Custom Sourcing Request",
    description: "Request specific carat, origin, or certified investment stones.",
  },
] as const;

export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export const BOOKING_TIME_SLOTS = [
  "10:30 AM",
  "12:00 PM",
  "02:00 PM",
  "04:00 PM",
  "06:00 PM",
  "08:00 PM",
] as const;

export const BANK_TRANSFER_DETAILS = {
  bankName: "Meezan Bank Limited / Marij Gems Stones",
  accountTitle: "Marij Gems Stones",
  accountNumber: "0344-5367494 (Contact for IBAN & Confirmation)",
  whatsappConfirm: STORE_PHONE,
  note: `After transfer, please share your payment screenshot on WhatsApp (${STORE_PHONE}) with your Order Number.`,
};

export const STUDIO_GEM_GALLERY = [
  { label: "Emerald Studio", url: "/images/gems/emerald.jpg", type: "Emerald" },
  { label: "Ruby Studio", url: "/images/gems/ruby.jpg", type: "Ruby" },
  { label: "Sapphire Studio", url: "/images/gems/sapphire.jpg", type: "Sapphire" },
  { label: "Diamond Studio", url: "/images/gems/diamond.jpg", type: "Diamond" },
  { label: "Aquamarine Studio", url: "/images/gems/aquamarine.jpg", type: "Aquamarine" },
  { label: "Tourmaline Studio", url: "/images/gems/tourmaline.jpg", type: "Tourmaline" },
  { label: "Black Opal Studio", url: "/images/gems/opal.jpg", type: "Opal" },
  { label: "Tanzanite Studio", url: "/images/gems/tanzanite.jpg", type: "Tanzanite" },
  { label: "Imperial Topaz Studio", url: "/images/gems/topaz.jpg", type: "Topaz" },
  { label: "Spinel Studio", url: "/images/gems/spinel.jpg", type: "Spinel" },
];

export const GEM_TYPE_PREFIX: Record<string, string> = {
  Emerald: "EMR",
  Ruby: "RUB",
  Sapphire: "SAP",
  Diamond: "DIA",
  Aquamarine: "AQU",
  Tourmaline: "TRM",
  Topaz: "TPZ",
  Garnet: "GAR",
  Amethyst: "AME",
  Opal: "OPL",
  Peridot: "PER",
  Tanzanite: "TNZ",
  Spinel: "SPN",
  Pearl: "PRL",
  Turquoise: "TRQ",
  "Lapis Lazuli": "LAP",
  Morganite: "MRG",
  Alexandrite: "ALX",
  Zircon: "ZRC",
  Jade: "JDE",
  Citrine: "CTR",
  Onyx: "ONX",
  Other: "GEM",
};

export const FREE_SHIPPING_THRESHOLD_USD = 500;
export const STANDARD_INSURED_SHIPPING_USD = 25;
