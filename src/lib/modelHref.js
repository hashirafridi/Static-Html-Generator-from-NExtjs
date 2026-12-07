import fs from "fs";
import path from "path";
import { modelSlugFromTitle } from "./modelImage.js";

const URLS_FILE = path.join(process.cwd(), "urls.txt");
const SITE = "https://enginefinders.co.uk";

/** @type {Set<string>|null} path keys like "bmw-7-series-engines" */
let pathIndex = null;

function ensureUrlIndex() {
  if (pathIndex) return;
  pathIndex = new Set();

  if (!fs.existsSync(URLS_FILE)) return;

  const raw = fs.readFileSync(URLS_FILE, "utf8");
  const locs = raw.matchAll(/<loc>\s*(https?:\/\/enginefinders\.co\.uk\/([^<\s]+))\s*<\/loc>/gi);

  for (const m of locs) {
    const pathPart = decodeURIComponent(m[2] || "")
      .replace(/\/+$/, "")
      .toLowerCase();
    // Only direct /slug pages — ignore /blog/..., nested paths, query junk
    if (!pathPart || pathPart.includes("/")) continue;
    pathIndex.add(pathPart);
  }
}

function brandUrlPrefixes(brand) {
  const b = String(brand || "").toLowerCase();
  if (b.includes("land")) return ["land-rover", "range-rover"];
  if (b.includes("jaguar")) return ["jaguar"];
  if (b.includes("mercedes")) return ["mercedes-benz"];
  if (b.includes("bmw")) return ["bmw"];
  return ["bmw"];
}

function brandHubHref(brand) {
  ensureUrlIndex();
  const b = String(brand || "").toLowerCase();
  const hubs = [];
  if (b.includes("land")) hubs.push("land-rover-engines");
  else if (b.includes("jaguar")) hubs.push("jaguar-engines");
  else if (b.includes("mercedes")) hubs.push("mercedes-benz-engines");
  else hubs.push("bmw-engines");

  for (const hub of hubs) {
    if (pathIndex.has(hub)) return `${SITE}/${hub}`;
  }
  return `${SITE}/${hubs[0]}`;
}

/** Build candidate sitemap slugs for a model card. */
function candidateSlugs(brand, modelSlug) {
  if (!modelSlug) return [];

  const slug = modelSlug
    .replace(/-enquiries$/i, "")
    .replace(/^-|-$/g, "");
  if (!slug) return [];

  const prefixes = brandUrlPrefixes(brand);
  const out = [];

  const push = (key) => {
    if (key && !out.includes(key)) out.push(key);
  };

  // Range Rover family often lives at /range-rover-*-engines (no land-rover- prefix)
  if (slug.startsWith("range-rover")) {
    push(`${slug}-engines`);
    push(`${slug}-engine`);
  }

  for (const prefix of prefixes) {
    push(`${prefix}-${slug}-engines`);
    push(`${prefix}-${slug}-engine`);

    // Mercedes GLA/GLC/GLK URLs often include "-class"
    if (
      !slug.includes("class") &&
      /^(gla|glc|glk|gl|clc)$/i.test(slug)
    ) {
      push(`${prefix}-${slug}-class-engines`);
      push(`${prefix}-${slug}-class-engine`);
    }
  }

  // Compound "range-rover-and-range-rover-sport" → try first meaningful part
  if (/-(and|or)-/.test(slug)) {
    const parts = slug.split(/-(?:and|or)-/).filter(Boolean);
    for (const part of parts) {
      for (const nested of candidateSlugs(brand, part)) push(nested);
    }
  }

  // Aliases
  if (slug === "velar") {
    for (const nested of candidateSlugs(brand, "range-rover-velar")) push(nested);
  }
  if (slug === "evoque") {
    for (const nested of candidateSlugs(brand, "range-rover-evoque")) push(nested);
  }
  if (slug === "sport" || slug === "range-rover-sport") {
    push("range-rover-sport-engines");
  }
  if (slug === "discovery-sport") {
    push("land-rover-discovery-sport-engine");
    push("landrover-discovery-sport-engines");
  }

  return out;
}

/**
 * Match a model card to a live Engine Finders model URL from urls.txt.
 * Prefers top-level pages like /bmw-7-series-engines (not trim/variant pages).
 */
export function resolveModelHref(brand, title) {
  ensureUrlIndex();
  const modelSlug = modelSlugFromTitle(title);
  const candidates = candidateSlugs(brand, modelSlug);

  for (const key of candidates) {
    if (pathIndex.has(key)) return `${SITE}/${key}`;
  }

  return brandHubHref(brand);
}

export function listIndexedModelPaths() {
  ensureUrlIndex();
  return Array.from(pathIndex).sort();
}
