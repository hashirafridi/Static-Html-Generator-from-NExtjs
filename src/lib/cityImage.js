import fs from "fs";
import path from "path";

const FALLBACK_CITY_IMAGE = "/SLS-AMG.webp";
const CITY_IMAGES_DIR = path.join(process.cwd(), "public", "cityimages");

/** Normalize city labels / filenames for lookup (spaces, hyphens, case). */
export function normalizeCityKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function buildCityImageMap() {
  const map = new Map();

  if (!fs.existsSync(CITY_IMAGES_DIR)) {
    return map;
  }

  for (const file of fs.readdirSync(CITY_IMAGES_DIR)) {
    if (!/\.webp$/i.test(file)) continue;
    const base = file.replace(/\.webp$/i, "").replace(/\s*\(\d+\)$/i, "").trim();
    const key = normalizeCityKey(base);
    if (!key) continue;
    // Prefer clean names if duplicates ever appear
    if (!map.has(key) || !/\(\d+\)/.test(file)) {
      map.set(key, `/cityimages/${file}`);
    }
  }

  return map;
}

const CITY_IMAGE_MAP = buildCityImageMap();

/**
 * Per-city header/backdrop image used by hero + header-photo sections.
 * Falls back to legacy SLS-AMG asset if a city file is missing.
 */
export function cityHeaderImage(city) {
  if (!city) return FALLBACK_CITY_IMAGE;
  return CITY_IMAGE_MAP.get(normalizeCityKey(city)) || FALLBACK_CITY_IMAGE;
}

export function listMappedCityImages() {
  return Array.from(CITY_IMAGE_MAP.entries()).map(([key, src]) => ({ key, src }));
}

export { FALLBACK_CITY_IMAGE };
