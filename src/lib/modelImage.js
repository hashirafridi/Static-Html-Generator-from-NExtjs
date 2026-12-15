import fs from "fs";
import path from "path";

const MODELS_DIR = path.join(process.cwd(), "public", "models-images");
const FALLBACK_BY_BRAND = {
  bmw: "/models-images/bmw-3-series.webp",
  jag: "/models-images/jag-xf.webp",
  lr: "/models-images/lr-discovery.webp",
  mb: "/models-images/mb-c-class.webp",
};

/**
 * Prefer colourful chassis / near-model shots so grids aren’t all black/silver.
 * Keys are model slugs (no brand prefix). Values are basenames without .webp.
 */
const COLORFUL_PREFERRED = {
  bmw: {
    "1-series": "bmw-1-series-f40",
    "2-series": "bmw-2-series",
    // Only use existing catalogue shots with clean transparent BGs (no AI cutouts)
    "3-series": "bmw-m3",
    "4-series": "bmw-4-series",
    "5-series": "bmw-5-series",
    "6-series": "bmw-6-series",
    "7-series": "bmw-7-series",
    "8-series": "bmw-m8",
    m2: "bmw-m4",
    m3: "bmw-m3",
    m4: "bmw-m4",
    m5: "bmw-m5",
    m8: "bmw-m8",
    x1: "bmw-x1-u11",
    x2: "bmw-x2",
    x3: "bmw-x3-f25",
    x4: "bmw-x2",
    x5: "bmw-x5-g05",
    x6: "bmw-x5-g05",
    x7: "bmw-x5-g05",
    "z-series": "bmw-z-series",
  },
};

/** Basenames treated as vivid (not black/silver/grey). Used for guide staggering. */
const VIVID_BASES_BY_PREFIX = {
  bmw: [
    "bmw-m3",
    "bmw-4-series",
    "bmw-5-series",
    "bmw-2-series",
    "bmw-m4",
    "bmw-x5-g05",
    "bmw-x1-u11",
    "bmw-x2",
    "bmw-6-series",
    "bmw-7-series",
    "bmw-z-series",
    "bmw-1-series-f40",
    "bmw-x3-f25",
  ],
};

/** Mono / low-chroma defaults we try to break up in a row. */
const MONO_HINT =
  /(?:^|-)(3-series|1-series|8-series|x3|x4|x5|x6|x7|x1|m2)(?:\.webp)?$/i;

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
function colorfulPreferredSrc(prefix, slug) {
  ensureIndex();
  const map = COLORFUL_PREFERRED[prefix];
  if (!map || !slug) return null;
  // Exact slug, then first token (e.g. x5 from longer compounds)
  const keys = [slug, slug.split("-").slice(0, 2).join("-"), slug.split("-")[0]];
  for (const key of keys) {
    const base = map[key];
    if (base && fileIndex.has(base)) return fileIndex.get(base);
  }
  return null;
}

export function resolveModelImage(brand, title, usedSet) {
  ensureIndex();
  const prefix = brandModelPrefix(brand);
  let slug = modelSlugFromTitle(title);
  slug = slug.replace(/-enquiries$/i, "").replace(/^-|-$/g, "");

  // Prefer a known colourful shot for this model when available
  let src = colorfulPreferredSrc(prefix, slug);

  if (!src) src = pickBestMatch(prefix, slug);

  // Compound headings: "Range Rover and Range Rover Sport", "Velar and Freelander"
  if (!src && /-(and|or)-/.test(slug)) {
    const parts = slug.split(/-(?:and|or)-/).map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      const aliases = [part];
      if (part === "velar") aliases.push("range-rover-velar");
      if (part === "evoque") aliases.push("range-rover-evoque");
      if (part === "sport") aliases.push("range-rover-sport");
      for (const alias of aliases) {
        src = colorfulPreferredSrc(prefix, alias) || pickBestMatch(prefix, alias);
        if (src) break;
      }
      if (src) break;
    }
  }

  if (!src) src = brandFallbackModelImage(brand);
  if (usedSet && src) usedSet.add(src);
  return src;
}

function vividPoolForBrand(brand) {
  ensureIndex();
  const prefix = brandModelPrefix(brand);
  const preferred = (VIVID_BASES_BY_PREFIX[prefix] || []).filter((b) =>
    fileIndex.has(b)
  );
  if (preferred.length) {
    return preferred.map((b) => fileIndex.get(b));
  }
  const list = byPrefix.get(prefix) || [];
  const generics = list.filter((b) => (b.match(/-/g) || []).length <= 2);
  const pool = generics.length ? generics : list;
  return pool.map((b) => fileIndex.get(b)).filter(Boolean);
}

function isLikelyMonoSrc(src) {
  const base = String(src || "")
    .replace(/^\/models-images\//, "")
    .replace(/\.webp$/i, "");
  // Explicit vivid overrides
  for (const list of Object.values(VIVID_BASES_BY_PREFIX)) {
    if (list.includes(base)) return false;
  }
  if (/blue|red|m4|m3|m8|2-series|4-series|5-series|6-series|7-series|z-series|x2|u11|g05|f40/i.test(base)) {
    return false;
  }
  return MONO_HINT.test(base) || /series$|x\d$/.test(base);
}

/**
 * Ensure a card image list isn’t a run of same-tone (black/silver) cars.
 * Keeps titles; only swaps image paths to colourful near-model shots.
 * Allows up to 2 mono neighbours; never 3+ in a row.
 */
export function diversifyCardImages(brand, cards = []) {
  if (!cards.length) return cards;
  const vivid = vividPoolForBrand(brand);
  if (vivid.length < 2) return cards;

  let vividCursor = 0;
  let monoRun = 0;
  const usedVivid = new Set();
  const out = [];

  for (let index = 0; index < cards.length; index++) {
    const card = cards[index];
    let src = card.image;
    const prev = out[index - 1]?.image;
    const mono = isLikelyMonoSrc(src);

    if (mono) monoRun += 1;
    else monoRun = 0;

    // Break runs of 3+ mono; also break the middle card of a 3-col row of monos
    const rowMiddleOfMonoRow =
      mono &&
      index % 3 === 1 &&
      monoRun >= 2 &&
      isLikelyMonoSrc(cards[index + 1]?.image ?? "");

    if (mono && (monoRun >= 3 || rowMiddleOfMonoRow)) {
      let next = null;
      for (let i = 0; i < vivid.length; i++) {
        const candidate = vivid[(vividCursor + i) % vivid.length];
        if (candidate !== src && candidate !== prev && !usedVivid.has(candidate)) {
          next = candidate;
          vividCursor = (vividCursor + i + 1) % vivid.length;
          break;
        }
      }
      if (!next) {
        next =
          vivid.find((v) => v !== src && v !== prev) ||
          vivid[index % vivid.length];
        vividCursor = (vividCursor + 1) % vivid.length;
      }
      src = next;
      monoRun = 0;
      usedVivid.add(src);
      out.push({ ...card, image: src });
    } else {
      if (!mono) usedVivid.add(src);
      out.push(mono && src !== card.image ? { ...card, image: src } : card);
    }
  }

  return out;
}

/** Cycle brand model images for guide cards when titles don’t map cleanly. */
export function resolveGuideCardImage(brand, index, modelImages = [], usedSet) {
  ensureIndex();
  const vivid = vividPoolForBrand(brand);
  // Prefer a staggered colourful pool so guide cards don’t match neighbours
  if (vivid.length) {
    const src = vivid[index % vivid.length];
    if (usedSet && src) usedSet.add(src);
    return src;
  }
  if (modelImages.length) {
    const src = modelImages[index % modelImages.length];
    if (usedSet && src) usedSet.add(src);
    return src;
  }
  const prefix = brandModelPrefix(brand);
  const list = byPrefix.get(prefix) || [];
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
