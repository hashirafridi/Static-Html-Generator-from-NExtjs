import MODEL_IMAGES from "../data/modelImages.json";

const FALLBACK_BY_BRAND = {
  bmw: "/models-images/bmw-3-series.webp",
  jag: "/models-images/jag-xf.webp",
  lr: "/models-images/lr-discovery.webp",
  mb: "/models-images/mb-c-class.webp",
  audi: "/models-images/bmw-3-series.webp",
  vw: "/models-images/vw-golf.webp",
  ford: "/models-images/bmw-3-series.webp",
  mini: "/models-images/mini-hatch-3-door.webp",
  por: "/models-images/por-cayenne.webp",
};

const fileIndex = new Map(
  MODEL_IMAGES.map((base) => [base, `/models-images/${base}.webp`])
);

const byPrefix = new Map();
for (const base of MODEL_IMAGES) {
  const prefix = base.split("-")[0];
  if (!byPrefix.has(prefix)) byPrefix.set(prefix, []);
  byPrefix.get(prefix).push(base);
}
for (const list of byPrefix.values()) {
  list.sort((a, b) => a.length - b.length || a.localeCompare(b));
}

export function brandModelPrefix(brand) {
  const b = String(brand || "").toLowerCase();
  if (b.includes("land")) return "lr";
  if (b.includes("jaguar") || b === "jag") return "jag";
  if (b.includes("mercedes") || b === "mb") return "mb";
  if (b.includes("volkswagen") || b === "vw") return "vw";
  if (b.includes("porsche") || b === "por") return "por";
  if (b.includes("mini")) return "mini";
  if (b.includes("audi")) return "audi";
  if (b.includes("ford")) return "ford";
  if (b.includes("bmw")) return "bmw";
  return "bmw";
}

export function modelSlugFromTitle(title) {
  let t = String(title || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\breplacement engines?\b/gi, "")
    .replace(/\bengines?\b/gi, "")
    .replace(/\boptions?\b/gi, "")
    .replace(/^(bmw|jaguar|land\s*rover|mercedes[-\s]?benz|mercedes|volkswagen|porsche|mini|audi|ford)\s+/i, "")
    .trim()
    .toLowerCase();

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

  slug = slug
    .replace(/^(bmw|jaguar|jag|land-rover|lr|mercedes-benz|mercedes|mb|volkswagen|vw|porsche|por|mini|audi|ford)-/, "")
    .replace(/^-|-$/g, "");

  return slug;
}

function pickBestMatch(prefix, slug) {
  if (!slug) return null;

  const candidates = [slug];
  const stripped = slug.replace(
    /^(bmw|jaguar|jag|land-rover|lr|mercedes-benz|mercedes|mb|volkswagen|vw|porsche|por|mini|audi|ford)-/,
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
  const prefix = brandModelPrefix(brand);
  const preferred = FALLBACK_BY_BRAND[prefix];
  if (
    preferred &&
    fileIndex.has(
      preferred.replace(/^\/models-images\//, "").replace(/\.webp$/i, "")
    )
  ) {
    return preferred;
  }
  const list = byPrefix.get(prefix) || [];
  if (list.length) return fileIndex.get(list[0]);
  return "/models-images/bmw-3-series.webp";
}

/** Resolve image for popup from make + model (API or card title). */
export function resolveVehicleImage(brand, modelOrTitle) {
  const prefix = brandModelPrefix(brand);
  let slug = modelSlugFromTitle(modelOrTitle);
  slug = slug.replace(/-enquiries$/i, "").replace(/^-|-$/g, "");

  let src = pickBestMatch(prefix, slug);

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

  return src || brandFallbackModelImage(brand);
}

export function formatVehicleLabel(brand, model) {
  const b = String(brand || "").trim();
  const m = String(model || "")
    .replace(/\breplacement engines?\b/gi, "")
    .replace(/\bengines?\b/gi, "")
    .trim();
  if (b && m) {
    const mLower = m.toLowerCase();
    const bLower = b.toLowerCase();
    if (mLower.startsWith(bLower)) return m;
    return `${b} ${m}`;
  }
  return b || m || "your vehicle";
}
