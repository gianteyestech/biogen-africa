/**
 * CMS Library — server-side only.
 * Reads and writes CMS data to Hostinger MySQL database (with local JSON fallback).
 */
import "server-only";
import fs from "fs/promises";
import path from "path";
import pool from "./db";

// Re-export everything from cms-types for convenience in server code
export type {
  CMSProduct,
  CMSCategory,
  CMSCircleCat,
  CMSCategoriesFile,
  CMSHeroSlide,
  CMSPromoBanner,
  CMSTrustFeature,
  CMSSiteConfig,
  CMSPageSection,
  CMSPagesConfig,
} from "./cms-types";
export { filterProductsByCategory, getSavePercent } from "./cms-types";

import type {
  CMSProduct,
  CMSCategoriesFile,
  CMSHeroSlide,
  CMSSiteConfig,
  CMSPagesConfig,
} from "./cms-types";

// ─── Path helpers (Fallback) ──────────────────────────────────────────────────
const CMS_DIR = path.join(process.cwd(), "src", "cms");
const file = (name: string) => path.join(CMS_DIR, name);

async function readJsonFile<T>(filename: string): Promise<T> {
  const raw = await fs.readFile(file(filename), "utf-8");
  return JSON.parse(raw) as T;
}

// ─── Database helper functions ───────────────────────────────────────────────
let isTableInitialized = false;

async function ensureTable(): Promise<void> {
  if (isTableInitialized) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS cms_store (
        store_key VARCHAR(100) PRIMARY KEY,
        data LONGTEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    isTableInitialized = true;
  } catch (err) {
    console.error("Failed to initialize Hostinger MySQL table:", err);
  }
}

async function getStoreData<T>(key: string, fallbackFile: string): Promise<T> {
  await ensureTable();
  try {
    const [rows] = await pool.query<any[]>(
      "SELECT data FROM cms_store WHERE store_key = ?",
      [key]
    );
    if (rows && rows.length > 0) {
      return JSON.parse(rows[0].data) as T;
    }
  } catch (err) {
    console.warn(`Hostinger DB read failed for key "${key}", falling back to file "${fallbackFile}":`, err);
  }

  // Fallback to local JSON file and seed to database if possible
  const localData = await readJsonFile<T>(fallbackFile);
  saveStoreData(key, localData).catch(() => {});
  return localData;
}

async function saveStoreData<T>(key: string, data: T): Promise<void> {
  await ensureTable();
  const jsonString = JSON.stringify(data);
  try {
    await pool.query(
      `INSERT INTO cms_store (store_key, data) 
       VALUES (?, ?) 
       ON DUPLICATE KEY UPDATE data = VALUES(data)`,
      [key, jsonString]
    );
  } catch (err) {
    console.error(`Hostinger DB write failed for key "${key}":`, err);
    // Also update local file if possible (e.g. in dev)
    try {
      await fs.writeFile(file(key.replace("_", "-") + ".json"), JSON.stringify(data, null, 2), "utf-8");
    } catch {}
  }
}

// ─── Read functions ───────────────────────────────────────────────────────────
export async function getCMSProducts(): Promise<CMSProduct[]> {
  return getStoreData<CMSProduct[]>("products", "products.json");
}

export async function getCMSProduct(id: string): Promise<CMSProduct | undefined> {
  const products = await getCMSProducts();
  return products.find((p) => p.id === id);
}

export async function getCMSCategories(): Promise<CMSCategoriesFile> {
  return getStoreData<CMSCategoriesFile>("categories", "categories.json");
}

export async function getCMSHeroSlides(): Promise<CMSHeroSlide[]> {
  return getStoreData<CMSHeroSlide[]>("hero_slides", "hero-slides.json");
}

export async function getCMSSiteConfig(): Promise<CMSSiteConfig> {
  const config = await getStoreData<CMSSiteConfig>("site_config", "site-config.json");
  // ── Backward-compatibility migration ─────────────────────────────────────
  // If the DB row predates the paymentMethods field, inject defaults from the
  // local JSON file and persist the updated config back to the DB.
  if (!config.paymentMethods) {
    try {
      const defaultCfg = await readJsonFile<CMSSiteConfig>("site-config.json");
      config.paymentMethods = defaultCfg.paymentMethods ?? [];
    } catch {
      config.paymentMethods = [];
    }
    saveStoreData("site_config", config).catch(() => {});
  }
  return config;
}

export async function getCMSPagesConfig(): Promise<CMSPagesConfig> {
  return getStoreData<CMSPagesConfig>("pages", "pages.json");
}

// ─── Product write functions ──────────────────────────────────────────────────
export async function createCMSProduct(product: CMSProduct): Promise<void> {
  const products = await getCMSProducts();
  if (products.find((p) => p.id === product.id)) {
    throw new Error(`Product with id "${product.id}" already exists.`);
  }
  products.push(product);
  await saveStoreData("products", products);
}

export async function updateCMSProduct(id: string, updates: Partial<CMSProduct>): Promise<void> {
  const products = await getCMSProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error(`Product "${id}" not found.`);
  products[idx] = { ...products[idx], ...updates };
  await saveStoreData("products", products);
}

export async function deleteCMSProduct(id: string): Promise<void> {
  const products = await getCMSProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) throw new Error(`Product "${id}" not found.`);
  await saveStoreData("products", filtered);
}

// ─── Category write functions ─────────────────────────────────────────────────
export async function updateCMSCategories(data: CMSCategoriesFile): Promise<void> {
  await saveStoreData("categories", data);
}

// ─── Hero slide write functions ───────────────────────────────────────────────
export async function updateCMSHeroSlides(slides: CMSHeroSlide[]): Promise<void> {
  await saveStoreData("hero_slides", slides);
}

// ─── Site config write function ───────────────────────────────────────────────
export async function updateCMSSiteConfig(config: CMSSiteConfig): Promise<void> {
  await saveStoreData("site_config", config);
}

// ─── Pages config write function ─────────────────────────────────────────────
export async function updateCMSPagesConfig(config: CMSPagesConfig): Promise<void> {
  await saveStoreData("pages", config);
}
