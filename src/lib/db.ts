import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";

export interface GemRecord {
  id: number;
  sku: string;
  name: string;
  gem_type: string;
  carat: number;
  cut: string;
  clarity: string;
  color: string;
  origin: string;
  treatment: string;
  certification: string;
  dimensions: string;
  price_usd: number;
  compare_at_usd: number | null;
  stock_qty: number;
  is_unique: number;
  status: string;
  is_featured: number;
  is_daily_arrival: number;
  listed_date: string;
  description: string;
  image_url: string;
  gallery_json: string;
  created_at: string;
  updated_at: string;
}

export interface OrderRecord {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  country: string;
  currency_code: string;
  exchange_rate: number;
  subtotal_usd: number;
  shipping_usd: number;
  total_usd: number;
  total_local: number;
  payment_method: string;
  payment_status: string;
  payment_reference: string;
  status: string;
  notes: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRecord {
  id: number;
  order_id: number;
  gem_id: number | null;
  gem_sku: string;
  gem_name: string;
  gem_type: string;
  carat: number;
  image_url: string;
  quantity: number;
  unit_price_usd: number;
  unit_price_local: number;
}

export interface BookingRecord {
  id: number;
  booking_code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_country: string;
  booking_type: string;
  gem_id: number | null;
  gem_name: string;
  preferred_date: string;
  preferred_time: string;
  budget_currency: string;
  budget_amount: number | null;
  notes: string;
  status: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface CurrencyRateCacheRecord {
  base_code: string;
  rates_json: string;
  source: string;
  updated_at: string;
}

export interface AdminUserRecord {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  created_at: string;
}

export function toPlain<T>(row: unknown): T | null {
  if (!row || typeof row !== "object") return null;
  return { ...(row as Record<string, unknown>) } as T;
}

export function toPlainList<T>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as Record<string, unknown>) }) as T);
}

export function getLocalDateString(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const globalForDb = globalThis as unknown as {
  __marijGemsDb?: DatabaseSyncType;
};

function loadSqliteModule(): typeof import("node:sqlite") {
  const proc = process as unknown as {
    getBuiltinModule?: (name: string) => typeof import("node:sqlite");
  };
  if (typeof proc.getBuiltinModule === "function") {
    return proc.getBuiltinModule("node:sqlite");
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("node:sqlite") as typeof import("node:sqlite");
}

function initSchema(db: DatabaseSyncType): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS gems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      gem_type TEXT NOT NULL,
      carat REAL NOT NULL,
      cut TEXT NOT NULL,
      clarity TEXT NOT NULL,
      color TEXT NOT NULL,
      origin TEXT NOT NULL,
      treatment TEXT NOT NULL,
      certification TEXT NOT NULL,
      dimensions TEXT NOT NULL DEFAULT '',
      price_usd REAL NOT NULL,
      compare_at_usd REAL,
      stock_qty INTEGER NOT NULL DEFAULT 1,
      is_unique INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'available',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_daily_arrival INTEGER NOT NULL DEFAULT 1,
      listed_date TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      gallery_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      customer_phone TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      city TEXT NOT NULL,
      country TEXT NOT NULL,
      currency_code TEXT NOT NULL,
      exchange_rate REAL NOT NULL,
      subtotal_usd REAL NOT NULL,
      shipping_usd REAL NOT NULL,
      total_usd REAL NOT NULL,
      total_local REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      payment_reference TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT NOT NULL DEFAULT '',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      gem_id INTEGER,
      gem_sku TEXT NOT NULL,
      gem_name TEXT NOT NULL,
      gem_type TEXT NOT NULL,
      carat REAL NOT NULL,
      image_url TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      unit_price_usd REAL NOT NULL,
      unit_price_local REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (gem_id) REFERENCES gems(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      customer_phone TEXT NOT NULL,
      customer_country TEXT NOT NULL DEFAULT '',
      booking_type TEXT NOT NULL,
      gem_id INTEGER,
      gem_name TEXT NOT NULL DEFAULT '',
      preferred_date TEXT NOT NULL,
      preferred_time TEXT NOT NULL,
      budget_currency TEXT NOT NULL DEFAULT 'USD',
      budget_amount REAL,
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (gem_id) REFERENCES gems(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS currency_rates (
      base_code TEXT PRIMARY KEY,
      rates_json TEXT NOT NULL,
      source TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_gems_listed_date ON gems(listed_date);
    CREATE INDEX IF NOT EXISTS idx_gems_type ON gems(gem_type);
    CREATE INDEX IF NOT EXISTS idx_gems_status ON gems(status);
    CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
    CREATE INDEX IF NOT EXISTS idx_bookings_code ON bookings(booking_code);
  `);
}

function seedDatabase(db: DatabaseSyncType): void {
  const nowIso = new Date().toISOString();
  const today = getLocalDateString(0);
  const yesterday = getLocalDateString(-1);
  const twoDaysAgo = getLocalDateString(-2);
  const threeDaysAgo = getLocalDateString(-3);

  const adminCountRow = toPlain<{ cnt: number }>(
    db.prepare("SELECT COUNT(*) as cnt FROM admin_users").get()
  );
  if (!adminCountRow || adminCountRow.cnt === 0) {
    db.prepare(
      "INSERT INTO admin_users (email, name, password_hash, created_at) VALUES (?, ?, ?, ?)"
    ).run(
      "admin@marijgems.com",
      "Marij Gems Admin",
      hashPassword("admin123"),
      nowIso
    );
  }

  const gemCountRow = toPlain<{ cnt: number }>(
    db.prepare("SELECT COUNT(*) as cnt FROM gems").get()
  );
  if (!gemCountRow || gemCountRow.cnt === 0) {
    const seedGems = [
      {
        sku: "MGS-EMR-1001",
        name: "Swat Valley Royal Vivid Emerald",
        gem_type: "Emerald",
        carat: 3.42,
        cut: "Emerald Cut",
        clarity: "VS1",
        color: "Vivid Muzo-Tone Forest Green",
        origin: "Swat Valley",
        treatment: "Unheated / Untreated",
        certification: "GRS",
        dimensions: "9.8 x 7.9 x 5.4 mm",
        price_usd: 2850,
        compare_at_usd: 3300,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 1,
        is_daily_arrival: 1,
        listed_date: today,
        description:
          "Exceptional crystal-clear natural Swat Valley emerald exhibiting intense saturated green fluorescence and crisp step-cut geometry. Accompanied by GRS lab dossier.",
        image_url: "/images/gems/emerald.jpg",
      },
      {
        sku: "MGS-RUB-1002",
        name: "Burmese Pigeon-Blood Unheated Ruby",
        gem_type: "Ruby",
        carat: 2.18,
        cut: "Cushion",
        clarity: "VVS2",
        color: "Pigeon-Blood Crimson",
        origin: "Burma / Myanmar",
        treatment: "Unheated / Untreated",
        certification: "GIA",
        dimensions: "8.1 x 6.9 x 4.4 mm",
        price_usd: 4200,
        compare_at_usd: 4850,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 1,
        is_daily_arrival: 1,
        listed_date: today,
        description:
          "Rare Mogok-type unheated crimson ruby with vivid internal silk glow and royal cushion proportions. Ideal centerpiece for heirloom rings.",
        image_url: "/images/gems/ruby.jpg",
      },
      {
        sku: "MGS-SAP-1003",
        name: "Ceylon Royal Blue Velvet Sapphire",
        gem_type: "Sapphire",
        carat: 4.05,
        cut: "Cushion",
        clarity: "VVS1",
        color: "Royal Cornflower Blue",
        origin: "Ceylon / Sri Lanka",
        treatment: "No Indication of Thermal Treatment",
        certification: "SSEF",
        dimensions: "10.2 x 8.4 x 5.8 mm",
        price_usd: 3650,
        compare_at_usd: 4100,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 1,
        is_daily_arrival: 1,
        listed_date: today,
        description:
          "Velvety royal blue Ceylon sapphire free of thermal enhancement, delivering extraordinary brilliance across every facet.",
        image_url: "/images/gems/sapphire.jpg",
      },
      {
        sku: "MGS-AQU-1004",
        name: "Skardu Santa-Maria Sky Aquamarine",
        gem_type: "Aquamarine",
        carat: 6.75,
        cut: "Emerald Cut",
        clarity: "FL / IF (Flawless)",
        color: "Deep Glacier Blue",
        origin: "Skardu / Gilgit",
        treatment: "Natural Unenhanced",
        certification: "IGI",
        dimensions: "13.1 x 9.8 x 6.7 mm",
        price_usd: 1180,
        compare_at_usd: 1450,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 1,
        is_daily_arrival: 1,
        listed_date: today,
        description:
          "Loupe-clean high-altitude Pakistani aquamarine from Shigar/Skardu with remarkable glacial saturation and razor-sharp step facets.",
        image_url: "/images/gems/aquamarine.jpg",
      },
      {
        sku: "MGS-OPL-1005",
        name: "Welo Black Fire Harlequin Opal",
        gem_type: "Opal",
        carat: 4.6,
        cut: "Cabochon",
        clarity: "Translucent",
        color: "Black Matrix with Neon Multi-Fire",
        origin: "Ethiopia",
        treatment: "Natural Unenhanced",
        certification: "Local Gem Lab",
        dimensions: "14.2 x 10.6 x 5.1 mm",
        price_usd: 740,
        compare_at_usd: 920,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 0,
        is_daily_arrival: 1,
        listed_date: today,
        description:
          "High-dome natural black fire opal displaying vivid emerald, electric cyan, and tangerine flashes under any light source.",
        image_url: "/images/gems/opal.jpg",
      },
      {
        sku: "MGS-SPN-1006",
        name: "Mahenge Neon Red Spinel",
        gem_type: "Spinel",
        carat: 2.34,
        cut: "Oval",
        clarity: "VVS1",
        color: "Jedi Neon Pinkish-Red",
        origin: "Tanzania",
        treatment: "Unheated / Untreated",
        certification: "AGL",
        dimensions: "8.7 x 6.8 x 4.6 mm",
        price_usd: 1590,
        compare_at_usd: 1850,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 0,
        is_daily_arrival: 1,
        listed_date: today,
        description:
          "Electrifying unheated Mahenge spinel offering high dispersion and zero dark extinction zones.",
        image_url: "/images/gems/spinel.jpg",
      },
      {
        sku: "MGS-DIA-1007",
        name: "GIA D-VVS1 Ideal Cut Diamond",
        gem_type: "Diamond",
        carat: 1.52,
        cut: "Round Brilliant",
        clarity: "VVS1",
        color: "D Colorless",
        origin: "Other",
        treatment: "Natural Unenhanced",
        certification: "GIA",
        dimensions: "7.38 x 7.41 x 4.54 mm",
        price_usd: 6900,
        compare_at_usd: 7600,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 1,
        is_daily_arrival: 0,
        listed_date: yesterday,
        description:
          "Triple-Excellent GIA certified natural earth-mined diamond with crisp hearts-and-arrows optical symmetry.",
        image_url: "/images/gems/diamond.jpg",
      },
      {
        sku: "MGS-TRM-1008",
        name: "Afghan Rubellite Pink Tourmaline",
        gem_type: "Tourmaline",
        carat: 3.88,
        cut: "Pear",
        clarity: "Eye Clean",
        color: "Vivid Magenta Rubellite",
        origin: "Afghanistan",
        treatment: "Natural Unenhanced",
        certification: "IGI",
        dimensions: "11.8 x 8.1 x 5.9 mm",
        price_usd: 980,
        compare_at_usd: 1190,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 0,
        is_daily_arrival: 0,
        listed_date: yesterday,
        description:
          "Rich magenta-pink Afghan rubellite tourmaline cut in an elegant elongated pear silhouette for pendant or ring setting.",
        image_url: "/images/gems/tourmaline.jpg",
      },
      {
        sku: "MGS-TNZ-1009",
        name: "Block-D Violet-Blue Tanzanite",
        gem_type: "Tanzanite",
        carat: 5.12,
        cut: "Cushion",
        clarity: "VVS1",
        color: "AAA Royal Violet-Blue",
        origin: "Tanzania",
        treatment: "Heated Only",
        certification: "GIA",
        dimensions: "11.0 x 9.2 x 6.5 mm",
        price_usd: 2150,
        compare_at_usd: 2550,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 1,
        is_daily_arrival: 0,
        listed_date: yesterday,
        description:
          "Top-grade AAA Merelani tanzanite showing strong trichroic violet, royal blue, and burgundy flashes.",
        image_url: "/images/gems/tanzanite.jpg",
      },
      {
        sku: "MGS-TPZ-1010",
        name: "Ouro Preto Imperial Golden Topaz",
        gem_type: "Topaz",
        carat: 4.45,
        cut: "Emerald Cut",
        clarity: "FL / IF (Flawless)",
        color: "Sherry Honey Amber",
        origin: "Brazil",
        treatment: "Unheated / Untreated",
        certification: "AGL",
        dimensions: "11.4 x 7.6 x 5.5 mm",
        price_usd: 1320,
        compare_at_usd: 1580,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 0,
        is_daily_arrival: 0,
        listed_date: yesterday,
        description:
          "Genuine untreated Brazilian imperial topaz with warm cognac-rose undertones and museum-grade polish.",
        image_url: "/images/gems/topaz.jpg",
      },
      {
        sku: "MGS-EMR-1011",
        name: "Panjshir Valley Collector Emerald",
        gem_type: "Emerald",
        carat: 2.65,
        cut: "Emerald Cut",
        clarity: "VS2",
        color: "Deep Spring Grass Green",
        origin: "Panjshir",
        treatment: "Minor Oil (Emerald)",
        certification: "GRS",
        dimensions: "9.1 x 7.1 x 4.9 mm",
        price_usd: 2290,
        compare_at_usd: 2650,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 0,
        is_daily_arrival: 0,
        listed_date: twoDaysAgo,
        description:
          "Classic Panjshir emerald prized for high crystal luster, bright bluish-green tone, and fine mineral clarity.",
        image_url: "/images/gems/emerald.jpg",
      },
      {
        sku: "MGS-SAP-1012",
        name: "Kashmir Blue Investment Sapphire",
        gem_type: "Sapphire",
        carat: 2.94,
        cut: "Oval",
        clarity: "VS1",
        color: "Velvety Peony Blue",
        origin: "Kashmir",
        treatment: "Unheated / Untreated",
        certification: "SSEF",
        dimensions: "9.0 x 7.2 x 5.1 mm",
        price_usd: 5400,
        compare_at_usd: 6200,
        stock_qty: 1,
        is_unique: 1,
        status: "available",
        is_featured: 1,
        is_daily_arrival: 0,
        listed_date: twoDaysAgo,
        description:
          "Collector-grade heirloom sapphire showcasing signature sleepy velvety blue brilliance under both warm and cool light.",
        image_url: "/images/gems/sapphire.jpg",
      },
      {
        sku: "MGS-GAR-1013",
        name: "Tsavorite & Mandarin Garnet Pair",
        gem_type: "Garnet",
        carat: 3.1,
        cut: "Oval",
        clarity: "Eye Clean",
        color: "Deep Spessartite & Crimson",
        origin: "Madagascar",
        treatment: "Unheated / Untreated",
        certification: "Local Gem Lab",
        dimensions: "8.8 x 6.9 x 4.7 mm",
        price_usd: 520,
        compare_at_usd: 640,
        stock_qty: 2,
        is_unique: 0,
        status: "available",
        is_featured: 0,
        is_daily_arrival: 0,
        listed_date: threeDaysAgo,
        description:
          "Natural high-dispersion unheated garnet with fiery brilliance and rich warm undertones, ideal for custom fine jewelry.",
        image_url: "/images/gems/ruby.jpg",
      },
      {
        sku: "MGS-AME-1014",
        name: "Siberian Deep Royal Amethyst",
        gem_type: "Amethyst",
        carat: 8.2,
        cut: "Cushion",
        clarity: "FL / IF (Flawless)",
        color: "Royal Purple with Red Flash",
        origin: "Brazil",
        treatment: "Natural Unenhanced",
        certification: "Local Gem Lab",
        dimensions: "13.5 x 11.4 x 7.8 mm",
        price_usd: 340,
        compare_at_usd: 420,
        stock_qty: 3,
        is_unique: 0,
        status: "available",
        is_featured: 0,
        is_daily_arrival: 0,
        listed_date: threeDaysAgo,
        description:
          "Precision-faceted Siberian-grade royal purple amethyst displaying crisp red secondary flashes and zero zoning.",
        image_url: "/images/gems/tanzanite.jpg",
      },
    ];

    const insertGem = db.prepare(`
      INSERT INTO gems (
        sku, name, gem_type, carat, cut, clarity, color, origin,
        treatment, certification, dimensions, price_usd, compare_at_usd,
        stock_qty, is_unique, status, is_featured, is_daily_arrival,
        listed_date, description, image_url, gallery_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const g of seedGems) {
      insertGem.run(
        g.sku,
        g.name,
        g.gem_type,
        g.carat,
        g.cut,
        g.clarity,
        g.color,
        g.origin,
        g.treatment,
        g.certification,
        g.dimensions,
        g.price_usd,
        g.compare_at_usd,
        g.stock_qty,
        g.is_unique,
        g.status,
        g.is_featured,
        g.is_daily_arrival,
        g.listed_date,
        g.description,
        g.image_url,
        JSON.stringify([g.image_url]),
        nowIso,
        nowIso
      );
    }
  }

  const orderCountRow = toPlain<{ cnt: number }>(
    db.prepare("SELECT COUNT(*) as cnt FROM orders").get()
  );
  if (!orderCountRow || orderCountRow.cnt === 0) {
    const sampleOrderDate = today.replace(/-/g, "");
    const r1 = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          shipping_address, city, country, currency_code, exchange_rate,
          subtotal_usd, shipping_usd, total_usd, total_local,
          payment_method, payment_status, payment_reference, status, notes, admin_notes,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        `ORD-${sampleOrderDate}-1001`,
        "Hamza Tariq",
        "hamza.tariq@example.com",
        "+92 300 8421190",
        "House 14, Street 7, F-7/2",
        "Islamabad",
        "Pakistan",
        "PKR",
        278.5,
        340,
        25,
        365,
        101652.5,
        "bank_transfer",
        "verified",
        "MB-TXN-88921",
        "confirmed",
        "Please include lab certificate sleeve.",
        "Verified transfer via WhatsApp.",
        nowIso,
        nowIso
      );

    db.prepare(
      `INSERT INTO order_items (
        order_id, gem_id, gem_sku, gem_name, gem_type, carat, image_url,
        quantity, unit_price_usd, unit_price_local
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      Number(r1.lastInsertRowid),
      14,
      "MGS-AME-1014",
      "Siberian Deep Royal Amethyst",
      "Amethyst",
      8.2,
      "/images/gems/tanzanite.jpg",
      1,
      340,
      94690
    );

    const r2 = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          shipping_address, city, country, currency_code, exchange_rate,
          subtotal_usd, shipping_usd, total_usd, total_local,
          payment_method, payment_status, payment_reference, status, notes, admin_notes,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        `ORD-${sampleOrderDate}-1002`,
        "Zara Al Mansoor",
        "zara.mansoor@example.com",
        "+971 50 492 3310",
        "Villa 22, Jumeirah 1",
        "Dubai",
        "United Arab Emirates",
        "AED",
        3.6725,
        1180,
        0,
        1180,
        4333.55,
        "cod",
        "pending",
        "",
        "pending",
        "Call 30 mins before insured courier arrival.",
        "Awaiting final dispatch confirmation.",
        nowIso,
        nowIso
      );

    db.prepare(
      `INSERT INTO order_items (
        order_id, gem_id, gem_sku, gem_name, gem_type, carat, image_url,
        quantity, unit_price_usd, unit_price_local
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      Number(r2.lastInsertRowid),
      4,
      "MGS-AQU-1004",
      "Skardu Santa-Maria Sky Aquamarine",
      "Aquamarine",
      6.75,
      "/images/gems/aquamarine.jpg",
      1,
      1180,
      4333.55
    );
  }

  const bookingCountRow = toPlain<{ cnt: number }>(
    db.prepare("SELECT COUNT(*) as cnt FROM bookings").get()
  );
  if (!bookingCountRow || bookingCountRow.cnt === 0) {
    const sampleDate = today.replace(/-/g, "");
    const tomorrow = getLocalDateString(1);
    const twoDaysForward = getLocalDateString(2);

    db.prepare(
      `INSERT INTO bookings (
        booking_code, customer_name, customer_email, customer_phone,
        customer_country, booking_type, gem_id, gem_name,
        preferred_date, preferred_time, budget_currency, budget_amount,
        notes, status, admin_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `BKG-${sampleDate}-2001`,
      "Bilal Qureshi",
      "bilal.q@example.com",
      "+92 321 5541209",
      "Pakistan",
      "private_viewing",
      1,
      "Swat Valley Royal Vivid Emerald",
      tomorrow,
      "04:00 PM",
      "PKR",
      850000,
      "Interested in comparing Swat and Panjshir emeralds under natural daylight.",
      "confirmed",
      "Prepared both Swat and Panjshir emeralds for 4 PM appointment.",
      nowIso,
      nowIso
    );

    db.prepare(
      `INSERT INTO bookings (
        booking_code, customer_name, customer_email, customer_phone,
        customer_country, booking_type, gem_id, gem_name,
        preferred_date, preferred_time, budget_currency, budget_amount,
        notes, status, admin_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      `BKG-${sampleDate}-2002`,
      "Sarah Jenkins",
      "sarah.j@example.co.uk",
      "+44 7700 900321",
      "United Kingdom",
      "video_inspection",
      3,
      "Ceylon Royal Blue Velvet Sapphire",
      twoDaysForward,
      "02:00 PM",
      "GBP",
      3200,
      "Would like a WhatsApp live macro video showing SSEF report.",
      "pending",
      "",
      nowIso,
      nowIso
    );
  }
}

export function getDb(): DatabaseSyncType {
  if (!globalForDb.__marijGemsDb) {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, "gems.db");
    const { DatabaseSync } = loadSqliteModule();
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    seedDatabase(db);
    globalForDb.__marijGemsDb = db;
  }
  return globalForDb.__marijGemsDb;
}
