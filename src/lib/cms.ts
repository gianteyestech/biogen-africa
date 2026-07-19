/**
 * CMS Library — server-side only.
 * Uses Node.js fs/promises to read and write JSON files under src/cms/.
 * Import types from @/lib/cms-types for client-side usage.
 */
import "server-only";
import fs from "fs/promises";
import path from "path";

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

// ─── Path helpers ────────────────────────────────────────────────────────────
const CMS_DIR = path.join(process.cwd(), "src", "cms");
const file = (name: string) => path.join(CMS_DIR, name);

async function readJson<T>(filename: string): Promise<T> {
  const raw = await fs.readFile(file(filename), "utf-8");
  return JSON.parse(raw) as T;
}

async function writeJson<T>(filename: string, data: T): Promise<void> {
  await fs.writeFile(file(filename), JSON.stringify(data, null, 2), "utf-8");
}

// ─── Read functions ───────────────────────────────────────────────────────────
export async function getCMSProducts(): Promise<CMSProduct[]> {
  return readJson<CMSProduct[]>("products.json");
}

export async function getCMSProduct(id: string): Promise<CMSProduct | undefined> {
  const products = await getCMSProducts();
  return products.find((p) => p.id === id);
}

export async function getCMSCategories(): Promise<CMSCategoriesFile> {
  return readJson<CMSCategoriesFile>("categories.json");
}

export async function getCMSHeroSlides(): Promise<CMSHeroSlide[]> {
  return readJson<CMSHeroSlide[]>("hero-slides.json");
}

export async function getCMSSiteConfig(): Promise<CMSSiteConfig> {
  return readJson<CMSSiteConfig>("site-config.json");
}

export async function getCMSPagesConfig(): Promise<CMSPagesConfig> {
  return readJson<CMSPagesConfig>("pages.json");
}

// ─── Product write functions ──────────────────────────────────────────────────
export async function createCMSProduct(product: CMSProduct): Promise<void> {
  const products = await getCMSProducts();
  if (products.find((p) => p.id === product.id)) {
    throw new Error(`Product with id "${product.id}" already exists.`);
  }
  products.push(product);
  await writeJson("products.json", products);
}

export async function updateCMSProduct(id: string, updates: Partial<CMSProduct>): Promise<void> {
  const products = await getCMSProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error(`Product "${id}" not found.`);
  products[idx] = { ...products[idx], ...updates };
  await writeJson("products.json", products);
}

export async function deleteCMSProduct(id: string): Promise<void> {
  const products = await getCMSProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) throw new Error(`Product "${id}" not found.`);
  await writeJson("products.json", filtered);
}

// ─── Category write functions ─────────────────────────────────────────────────
export async function updateCMSCategories(data: CMSCategoriesFile): Promise<void> {
  await writeJson("categories.json", data);
}

// ─── Hero slide write functions ───────────────────────────────────────────────
export async function updateCMSHeroSlides(slides: CMSHeroSlide[]): Promise<void> {
  await writeJson("hero-slides.json", slides);
}

// ─── Site config write function ───────────────────────────────────────────────
export async function updateCMSSiteConfig(config: CMSSiteConfig): Promise<void> {
  await writeJson("site-config.json", config);
}

// ─── Pages config write function ─────────────────────────────────────────────
export async function updateCMSPagesConfig(config: CMSPagesConfig): Promise<void> {
  await writeJson("pages.json", config);
}
