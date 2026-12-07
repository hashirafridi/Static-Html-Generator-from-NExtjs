import fs from "fs";
import path from "path";

const MODELS_DIR = path.join(process.cwd(), "public", "models-images");
const FALLBACK_BY_BRAND = {
  bmw: "/models-images/bmw-3-series.webp",
  jag: "/models-images/jag-xf.webp",
  lr: "/models-images/lr-discovery.webp",
  mb: "/models-images/mb-c-class.webp",
};

/** @type {Map<string, string>} basenameWithoutExt -> /models-images/file.webp */
let fileIndex = null;
/** @type {Map<string, string[]>} brandPrefix -> sorted basenames */
let byPrefix = null;

function ensureIndex() {
  if (fileIndex) return;
  fileIndex = new Map();
  byPrefix = new Map();

  if (!fs.existsSync(MODELS_DIR)) return;

  for (const file of fs.readdirSync(MODELS_DIR)) {
    if (!/\.webp$/i.test(file)) continue;
    const base = file.replace(/\.webp$/i, "");
    const src = `/models-images/${file}`;
    fileIndex.set(base, src);

    const prefix = base.split("-")[0];
    if (!byPrefix.has(prefix)) byPrefix.set(prefix, []);
    byPrefix.get(prefix).push(base);
  }

  for (const list of byPrefix.values()) {
    list.sort((a, b) => a.length - b.length || a.localeCompare(b));
  }
}

export function brandModelPrefix(brand) {
  const b = String(brand || "").toLowerCase();
  if (b.includes("land")) return "lr";
  if (b.includes("jaguar")) return "jag";
  if (b.includes("mercedes")) return "mb";
  if (b.includes("bmw")) return "bmw";
  return "bmw";
}

/** Turn a card title like "X5 replacement engines" into a slug fragment. */
export function modelSlugFromTitle(title) {
  let t = String(title || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\breplacement engines?\b/gi, "")
    .replace(/\bengines?\b/gi, "")
    .replace(/\boptions?\b/gi, "")
    .replace(/^(bmw|jaguar|land\s*rover|mercedes[-\s]?benz|mercedes)\s+/i, "")
    .trim()
    .toLowerCase();

  // Normalise common marque wording
  t = t
    .replace(/\brange\s*rover\b/g, "range-rover")
    .replace(/\bdiscovery\s*sport\b/g, "discovery-sport")
    .replace(/\bf[\s-]?pace\b/g, "f-pace")
    .replace(/\be[\s-]?pace\b/g, "e-pace")
    .replace(/\bf[\s-]?type\b/g, "f-type")
    .replace(/\ba[\s-]?class\b/g, "a-class")
    .replace(/\bb[\s-]?class\b/g, "b-class")
    .replace(/\bc[\s-]?class\b/g, "c-class")
    .replace(/\be[\s-]?class\b/g, "e-class")
    .replace(/\bg[\s-]?class\b/g, "g-class")
    .replace(/\bs[\s-]?class\b/g, "s-class")
    .replace(/\bm[\s-]?class\b/g, "m-class")
    .replace(/\b(\d)\s*series\b/g, "$1-series")
    .replace(/\bz[\s-]?series\b/g, "z-series");

  let slug = t
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  // Drop duplicated brand tokens if still present
  slug = slug
    .replace(/^(bmw|jaguar|jag|land-rover|lr|mercedes-benz|mercedes|mb)-/, "")
    .replace(/^-|-$/g, "");

  return slug;
}

function pickBestMatch(prefix, slug) {
  ensureIndex();
  if (!slug) return null;

  const candidates = [slug];
  // e.g. jaguar-f-pace → f-pace when brand already supplies jag-
  const stripped = slug.replace(
    /^(bmw|jaguar|jag|land-rover|lr|mercedes-benz|mercedes|mb)-/,
    ""
  );
  if (stripped && stripped !== slug) candidates.push(stripped);

  const list = byPrefix.get(prefix) || [];

  for (const s of candidates) {
    const exact = `${prefix}-${s}`;
    if (fileIndex.has(exact)) return fileIndex.get(exact);

    const hits = list.filter(
      (base) => base === exact || base.startsWith(`${exact}-`)
    );
    if (hits.length) {
      hits.sort((a, b) => a.length - b.length);
      return fileIndex.get(hits[0]);
    }
  }

  // Soft match on the best candidate tokens
  for (const s of candidates) {
    const tokens = s.split("-").filter(Boolean);
    if (!tokens.length) continue;
    const soft = list.filter((base) => {
      const rest = base.slice(prefix.length + 1);
      return tokens.every((tok) => rest.includes(tok));
    });
    if (soft.length) {
      soft.sort((a, b) => a.length - b.length);
      return fileIndex.get(soft[0]);
    }
  }

  return null;
}

export function brandFallbackModelImage(brand) {
  ensureIndex();
  const prefix = brandModelPrefix(brand);
  const preferred = FALLBACK_BY_BRAND[prefix];
  if (preferred && fileIndex.has(preferred.replace(/^\/models-images\//, "").replace(/\.webp$/i, ""))) {
    return preferred;
  }
  // First generic (shortest) file for brand
  const list = byPrefix.get(prefix) || [];
  if (list.length) return fileIndex.get(list[0]);
  return "/models-images/bmw-3-series.webp";
}

/**
 * Resolve a model-card / guide image from brand + title.
 * Tracks used paths when `usedSet` is provided (for cleanup).
 */
export function resolveModelImage(brand, title, usedSet) {
  ensureIndex();
  const prefix = brandModelPrefix(brand);
  let slug = modelSlugFromTitle(title);
  slug = slug.replace(/-enquiries$/i, "").replace(/^-|-$/g, "");

  let src = pickBestMatch(prefix, slug);

  // Compound headings: "Range Rover and Range Rover Sport", "Velar and Freelander"
  if (!src && /-(and|or)-/.test(slug)) {
    const parts = slug.split(/-(?:and|or)-/).map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      const aliases = [part];
      if (part === "velar") aliases.push("range-rover-velar");
      if (part === "evoque") aliases.push("range-rover-evoque");
      if (part === "sport") aliases.push("range-rover-sport");
      for (const alias of aliases) {
        src = pickBestMatch(prefix, alias);
        if (src) break;
      }
      if (src) break;
    }
  }

  if (!src) src = brandFallbackModelImage(brand);
  if (usedSet && src) usedSet.add(src);
  return src;
}

/** Cycle brand model images for guide cards when titles don’t map cleanly. */
export function resolveGuideCardImage(brand, index, modelImages = [], usedSet) {
  if (modelImages.length) {
    const src = modelImages[index % modelImages.length];
    if (usedSet && src) usedSet.add(src);
    return src;
  }
  ensureIndex();
  const prefix = brandModelPrefix(brand);
  const list = byPrefix.get(prefix) || [];
  // Prefer short generic names (no long chassis codes)
  const generics = list.filter((b) => (b.match(/-/g) || []).length <= 2);
  const pool = generics.length ? generics : list;
  if (!pool.length) return brandFallbackModelImage(brand);
  const src = fileIndex.get(pool[index % pool.length]);
  if (usedSet && src) usedSet.add(src);
  return src;
}

export function listModelImageFiles() {
  ensureIndex();
  return Array.from(fileIndex.values());
}

/** Absolute filesystem path for a /models-images/... URL */
export function modelImageFsPath(src) {
  if (!src?.startsWith("/models-images/")) return null;
  return path.join(process.cwd(), "public", src.replace(/^\//, ""));
}
