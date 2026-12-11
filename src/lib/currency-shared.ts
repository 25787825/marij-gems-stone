export interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  country: string;
  countryCode: string;
  decimals: number;
}

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  { code: "USD", name: "US Dollar", symbol: "$", country: "United States", countryCode: "US", decimals: 0 },
  { code: "PKR", name: "Pakistani Rupee", symbol: "Rs.", country: "Pakistan", countryCode: "PK", decimals: 0 },
  { code: "AED", name: "UAE Dirham", symbol: "AED", country: "United Arab Emirates", countryCode: "AE", decimals: 0 },
  { code: "SAR", name: "Saudi Riyal", symbol: "SAR", country: "Saudi Arabia", countryCode: "SA", decimals: 0 },
  { code: "GBP", name: "British Pound", symbol: "£", country: "United Kingdom", countryCode: "GB", decimals: 0 },
  { code: "EUR", name: "Euro", symbol: "€", country: "Eurozone", countryCode: "EU", decimals: 0 },
  { code: "INR", name: "Indian Rupee", symbol: "₹", country: "India", countryCode: "IN", decimals: 0 },
  { code: "CAD", name: "Canadian Dollar", symbol: "CA$", country: "Canada", countryCode: "CA", decimals: 0 },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", country: "Australia", countryCode: "AU", decimals: 0 },
  { code: "QAR", name: "Qatari Riyal", symbol: "QAR", country: "Qatar", countryCode: "QA", decimals: 0 },
  { code: "KWD", name: "Kuwaiti Dinar", symbol: "KWD", country: "Kuwait", countryCode: "KW", decimals: 2 },
  { code: "OMR", name: "Omani Rial", symbol: "OMR", country: "Oman", countryCode: "OM", decimals: 2 },
  { code: "BHD", name: "Bahraini Dinar", symbol: "BHD", country: "Bahrain", countryCode: "BH", decimals: 2 },
  { code: "TRY", name: "Turkish Lira", symbol: "₺", country: "Turkey", countryCode: "TR", decimals: 0 },
  { code: "MYR", name: "Malaysian Ringgit", symbol: "RM", country: "Malaysia", countryCode: "MY", decimals: 0 },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", country: "Singapore", countryCode: "SG", decimals: 0 },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", country: "Japan", countryCode: "JP", decimals: 0 },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", country: "China", countryCode: "CN", decimals: 0 },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF", country: "Switzerland", countryCode: "CH", decimals: 0 },
  { code: "HKD", name: "Hong Kong Dollar", symbol: "HK$", country: "Hong Kong", countryCode: "HK", decimals: 0 },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", country: "New Zealand", countryCode: "NZ", decimals: 0 },
  { code: "ZAR", name: "South African Rand", symbol: "R", country: "South Africa", countryCode: "ZA", decimals: 0 },
  { code: "EGP", name: "Egyptian Pound", symbol: "EGP", country: "Egypt", countryCode: "EG", decimals: 0 },
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", country: "Bangladesh", countryCode: "BD", decimals: 0 },
  { code: "LKR", name: "Sri Lankan Rupee", symbol: "Rs", country: "Sri Lanka", countryCode: "LK", decimals: 0 },
  { code: "THB", name: "Thai Baht", symbol: "฿", country: "Thailand", countryCode: "TH", decimals: 0 },
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", country: "Indonesia", countryCode: "ID", decimals: 0 },
  { code: "PHP", name: "Philippine Peso", symbol: "₱", country: "Philippines", countryCode: "PH", decimals: 0 },
  { code: "KRW", name: "South Korean Won", symbol: "₩", country: "South Korea", countryCode: "KR", decimals: 0 },
  { code: "BRL", name: "Brazilian Real", symbol: "R$", country: "Brazil", countryCode: "BR", decimals: 0 },
  { code: "MXN", name: "Mexican Peso", symbol: "MX$", country: "Mexico", countryCode: "MX", decimals: 0 },
  { code: "SEK", name: "Swedish Krona", symbol: "kr", country: "Sweden", countryCode: "SE", decimals: 0 },
  { code: "NOK", name: "Norwegian Krone", symbol: "kr", country: "Norway", countryCode: "NO", decimals: 0 },
  { code: "DKK", name: "Danish Krone", symbol: "kr", country: "Denmark", countryCode: "DK", decimals: 0 },
  { code: "PLN", name: "Polish Zloty", symbol: "zł", country: "Poland", countryCode: "PL", decimals: 0 },
  { code: "NGN", name: "Nigerian Naira", symbol: "₦", country: "Nigeria", countryCode: "NG", decimals: 0 },
];

export const FALLBACK_RATES_USD: Record<string, number> = {
  USD: 1,
  PKR: 278.5,
  AED: 3.6725,
  SAR: 3.75,
  GBP: 0.788,
  EUR: 0.945,
  INR: 84.6,
  CAD: 1.4,
  AUD: 1.54,
  QAR: 3.64,
  KWD: 0.307,
  OMR: 0.385,
  BHD: 0.376,
  TRY: 34.7,
  MYR: 4.44,
  SGD: 1.34,
  JPY: 150.2,
  CNY: 7.26,
  CHF: 0.88,
  HKD: 7.78,
  NZD: 1.69,
  ZAR: 18.1,
  EGP: 49.6,
  BDT: 119.5,
  LKR: 291.0,
  THB: 34.4,
  IDR: 15850,
  PHP: 58.6,
  KRW: 1405,
  BRL: 6.02,
  MXN: 20.3,
  SEK: 10.95,
  NOK: 11.08,
  DKK: 7.05,
  PLN: 4.06,
  NGN: 1665,
};

export const COUNTRY_TO_CURRENCY: Record<string, string> = {
  US: "USD",
  PK: "PKR",
  AE: "AED",
  SA: "SAR",
  GB: "GBP",
  UK: "GBP",
  DE: "EUR",
  FR: "EUR",
  IT: "EUR",
  ES: "EUR",
  NL: "EUR",
  BE: "EUR",
  AT: "EUR",
  PT: "EUR",
  IE: "EUR",
  FI: "EUR",
  GR: "EUR",
  EU: "EUR",
  IN: "INR",
  CA: "CAD",
  AU: "AUD",
  QA: "QAR",
  KW: "KWD",
  OM: "OMR",
  BH: "BHD",
  TR: "TRY",
  MY: "MYR",
  SG: "SGD",
  JP: "JPY",
  CN: "CNY",
  CH: "CHF",
  HK: "HKD",
  NZ: "NZD",
  ZA: "ZAR",
  EG: "EGP",
  BD: "BDT",
  LK: "LKR",
  TH: "THB",
  ID: "IDR",
  PH: "PHP",
  KR: "KRW",
  BR: "BRL",
  MX: "MXN",
  SE: "SEK",
  NO: "NOK",
  DK: "DKK",
  PL: "PLN",
  NG: "NGN",
};

export const TIMEZONE_TO_COUNTRY: Record<
  string,
  { countryCode: string; countryName: string; currency: string }
> = {
  "Asia/Karachi": { countryCode: "PK", countryName: "Pakistan", currency: "PKR" },
  "Asia/Dubai": { countryCode: "AE", countryName: "United Arab Emirates", currency: "AED" },
  "Asia/Riyadh": { countryCode: "SA", countryName: "Saudi Arabia", currency: "SAR" },
  "Asia/Qatar": { countryCode: "QA", countryName: "Qatar", currency: "QAR" },
  "Asia/Kuwait": { countryCode: "KW", countryName: "Kuwait", currency: "KWD" },
  "Asia/Muscat": { countryCode: "OM", countryName: "Oman", currency: "OMR" },
  "Asia/Bahrain": { countryCode: "BH", countryName: "Bahrain", currency: "BHD" },
  "Europe/London": { countryCode: "GB", countryName: "United Kingdom", currency: "GBP" },
  "Asia/Kolkata": { countryCode: "IN", countryName: "India", currency: "INR" },
  "Asia/Calcutta": { countryCode: "IN", countryName: "India", currency: "INR" },
  "Asia/Dhaka": { countryCode: "BD", countryName: "Bangladesh", currency: "BDT" },
  "Asia/Colombo": { countryCode: "LK", countryName: "Sri Lanka", currency: "LKR" },
  "Europe/Istanbul": { countryCode: "TR", countryName: "Turkey", currency: "TRY" },
  "Asia/Kuala_Lumpur": { countryCode: "MY", countryName: "Malaysia", currency: "MYR" },
  "Asia/Singapore": { countryCode: "SG", countryName: "Singapore", currency: "SGD" },
  "Asia/Tokyo": { countryCode: "JP", countryName: "Japan", currency: "JPY" },
  "Asia/Shanghai": { countryCode: "CN", countryName: "China", currency: "CNY" },
  "Asia/Hong_Kong": { countryCode: "HK", countryName: "Hong Kong", currency: "HKD" },
  "Asia/Seoul": { countryCode: "KR", countryName: "South Korea", currency: "KRW" },
  "Asia/Bangkok": { countryCode: "TH", countryName: "Thailand", currency: "THB" },
  "Asia/Jakarta": { countryCode: "ID", countryName: "Indonesia", currency: "IDR" },
  "Asia/Manila": { countryCode: "PH", countryName: "Philippines", currency: "PHP" },
  "Europe/Zurich": { countryCode: "CH", countryName: "Switzerland", currency: "CHF" },
  "Europe/Paris": { countryCode: "FR", countryName: "France", currency: "EUR" },
  "Europe/Berlin": { countryCode: "DE", countryName: "Germany", currency: "EUR" },
  "Europe/Rome": { countryCode: "IT", countryName: "Italy", currency: "EUR" },
  "Europe/Madrid": { countryCode: "ES", countryName: "Spain", currency: "EUR" },
  "Europe/Amsterdam": { countryCode: "NL", countryName: "Netherlands", currency: "EUR" },
  "Australia/Sydney": { countryCode: "AU", countryName: "Australia", currency: "AUD" },
  "Australia/Melbourne": { countryCode: "AU", countryName: "Australia", currency: "AUD" },
  "Pacific/Auckland": { countryCode: "NZ", countryName: "New Zealand", currency: "NZD" },
  "Africa/Johannesburg": { countryCode: "ZA", countryName: "South Africa", currency: "ZAR" },
  "Africa/Cairo": { countryCode: "EG", countryName: "Egypt", currency: "EGP" },
  "Africa/Lagos": { countryCode: "NG", countryName: "Nigeria", currency: "NGN" },
  "America/Toronto": { countryCode: "CA", countryName: "Canada", currency: "CAD" },
  "America/Vancouver": { countryCode: "CA", countryName: "Canada", currency: "CAD" },
  "America/Sao_Paulo": { countryCode: "BR", countryName: "Brazil", currency: "BRL" },
  "America/Mexico_City": { countryCode: "MX", countryName: "Mexico", currency: "MXN" },
  "America/New_York": { countryCode: "US", countryName: "United States", currency: "USD" },
  "America/Chicago": { countryCode: "US", countryName: "United States", currency: "USD" },
  "America/Los_Angeles": { countryCode: "US", countryName: "United States", currency: "USD" },
};

export function getCurrencyMeta(code: string): CurrencyInfo {
  const upper = (code || "USD").toUpperCase();
  return (
    SUPPORTED_CURRENCIES.find((c) => c.code === upper) ?? SUPPORTED_CURRENCIES[0]
  );
}

export function convertUsd(
  priceUsd: number,
  currencyCode: string,
  rates: Record<string, number>
): number {
  const upper = (currencyCode || "USD").toUpperCase();
  const rate = rates[upper] ?? FALLBACK_RATES_USD[upper] ?? 1;
  const raw = priceUsd * rate;
  const meta = getCurrencyMeta(upper);
  if (meta.decimals === 0) {
    return Math.round(raw);
  }
  const factor = Math.pow(10, meta.decimals);
  return Math.round(raw * factor) / factor;
}

export function formatCurrencyAmount(
  amount: number,
  currencyCode: string
): string {
  const meta = getCurrencyMeta(currencyCode);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: meta.code,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(amount);
  } catch {
    return `${meta.symbol} ${amount.toLocaleString("en-US")}`;
  }
}
