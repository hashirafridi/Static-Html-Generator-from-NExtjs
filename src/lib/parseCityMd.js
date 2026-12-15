import fs from "fs";
import path from "path";
import { cityHeaderImage } from "./cityImage";
import {
  resolveGuideCardImage,
  resolveModelImage,
  diversifyCardImages,
} from "./modelImage";
import { resolveModelHref } from "./modelHref";

/** Internal content folder — not part of the public URL */
export const CONTENT_DIR = "New folder";

function metaField(block, label) {
  const re = new RegExp(`\\*\\*${label}:\\*\\*\\s*(.+)`, "i");
  const match = block.match(re);
  return match ? match[1].trim() : "";
}

function contentAbsoluteDir() {
  return path.join(process.cwd(), CONTENT_DIR);
}

/** All city page slugs from *.md filenames (no extension) */
export function listCitySlugs() {
  const dir = contentAbsoluteDir();
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.replace(/\.md$/, ""))
    .sort();
}

export function cityMdRelativePath(slug) {
  return path.join(CONTENT_DIR, `${slug}.md`);
}

export function cityMdExists(slug) {
  return fs.existsSync(path.join(contentAbsoluteDir(), `${slug}.md`));
}

/**
 * Title-case H2s: capitalize major words, keep small connectors lowercase
 * (the, and, to, of, …) unless first/last. Preserve acronyms (BMW, VAT, FAQ).
 */
const HEADING_SMALL_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "but",
  "or",
  "nor",
  "for",
  "on",
  "at",
  "to",
  "by",
  "of",
  "in",
  "as",
  "vs",
  "via",
  "per",
  "with",
  "from",
  "into",
  "onto",
  "upon",
  "over",
  "than",
  "that",
]);

function titleCaseHeadingWord(word, forceCapitalize) {
  if (!word) return word;
  const match = String(word).match(/^([^A-Za-z0-9]*)([A-Za-z0-9][A-Za-z0-9']*)([^A-Za-z0-9]*)$/);
  if (!match) return word;
  const [, lead, core, trail] = match;

  // Keep all-caps acronyms / short codes (BMW, VAT, FAQ, UK, NE)
  if (/^[A-Z]{2,}$/.test(core)) return `${lead}${core}${trail}`;
  // Keep engine-style codes (N47, B48, S58B30)
  if (/^[A-Z]{1,3}\d+[A-Z0-9]*$/i.test(core) && core === core.toUpperCase()) {
    return `${lead}${core}${trail}`;
  }

  const lower = core.toLowerCase();
  if (!forceCapitalize && HEADING_SMALL_WORDS.has(lower)) {
    return `${lead}${lower}${trail}`;
  }
  return `${lead}${lower.charAt(0).toUpperCase()}${lower.slice(1)}${trail}`;
}

export function toHeadingTitleCase(heading) {
  const raw = String(heading || "").trim();
  if (!raw) return raw;

  const tokens = raw.split(/(\s+)/);
  const wordIndexes = [];
  tokens.forEach((token, index) => {
    if (token && !/^\s+$/.test(token) && /[A-Za-z0-9]/.test(token)) {
      wordIndexes.push(index);
    }
  });
  if (!wordIndexes.length) return raw;

  const firstIdx = wordIndexes[0];
  const lastIdx = wordIndexes[wordIndexes.length - 1];

  return tokens
    .map((token, index) => {
      if (!wordIndexes.includes(index)) return token;
      const force = index === firstIdx || index === lastIdx;
      if (token.includes("-")) {
        const parts = token.split("-");
        return parts
          .map((part, partIndex) => {
            const isEdgePart =
              partIndex === 0 || partIndex === parts.length - 1;
            // Title-edge tokens force only the compound edges; small words stay lower in the middle
            return titleCaseHeadingWord(part, force && isEdgePart);
          })
          .join("-");
      }
      return titleCaseHeadingWord(token, force);
    })
    .join("");
}

/** Strip HTML comments such as <!-- IMPLEMENTATION: ... --> */
function stripHtmlComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "").trim();
}

/** Remove empty HTML anchors (e.g. <a id="engine-quote"></a>) so they never leak into UI copy. */
function stripEmptyHtmlAnchors(text) {
  return String(text || "")
    .replace(/<a\b[^>]*>\s*<\/a>/gi, "")
    .replace(/^\s*<a\b[^>]*\/\s*>\s*$/gim, "")
    .trim();
}

export { parseInlineMarkdown } from "./inlineMarkdown";


/** Split markdown text block into non-empty paragraphs */
function splitParagraphs(block) {
  return stripHtmlComments(block)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\n/g, " ").trim())
    .filter(Boolean);
}

/** Parse hero models list from either "**Models covered:** A, B" or "**A · B · C**" */
function parseHeroModels(heroBlock) {
  const labeled = heroBlock.match(/\*\*Models covered:\*\*\s*(.+)/i);
  if (labeled) {
    return labeled[1]
      .split(",")
      .map((s) => s.replace(/\.$/, "").trim())
      .filter(Boolean);
  }

  const dotSeparated = heroBlock.match(/^\*\*([^*]+(?:·|•)[^*]+)\*\*$/m);
  if (dotSeparated) {
    return dotSeparated[1]
      .split(/[·•]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  return [];
}

/** Parse Section 2A: Models section (first H2 before Prices) */
function parseModelsSection(section, brand) {
  if (!section) return null;

  const parts = section.body.split(/^###\s+/m);
  const intro = splitParagraphs(parts[0] || "");
  const cards = diversifyCardImages(
    brand,
    parts.slice(1).map((rawCard) => {
      const nl = rawCard.indexOf("\n");
      const title = (nl === -1 ? rawCard : rawCard.slice(0, nl)).trim();
      const body = nl === -1 ? "" : rawCard.slice(nl + 1).trim();
      const paragraphs = splitParagraphs(body);

      return {
        title,
        paragraphs,
        image: resolveModelImage(brand, title),
        href: resolveModelHref(brand, title),
      };
    })
  );

  const { lead, accent } = withAccentFallback(
    section.heading,
    splitHeadingAccent(section.heading)
  );

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro,
    cards,
  };
}

/** Parse Section 2B: Engine Prices table section */
function parsePricesSection(section) {
  if (!section) return null;

  const tableParts = parseGenericTable(section.body);
  const intro = splitParagraphs(tableParts.before || "");
  const headers = tableParts.headers;
  const rows = tableParts.rows.map((cells) => ({
    code: cells[0] || "",
    engineType: cells[1] || "",
    used: cells[2] || "",
    reconditioned: cells[3] || "",
    rebuilt: cells[4] || "",
    cells,
  }));

  const afterTable = splitParagraphs(tableParts.after || "");

  let cta = null;
  const disclaimer = [];
  for (const p of afterTable) {
    const ctaMatch = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (ctaMatch && !cta) {
      cta = { label: ctaMatch[1].trim(), href: ctaMatch[2].trim() };
    } else {
      disclaimer.push(p);
    }
  }

  const { lead, accent } = withAccentFallback(
    section.heading,
    splitHeadingAccent(section.heading)
  );

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro,
    headers,
    rows,
    disclaimer,
    cta,
  };
}

function isConditionCardHeading(title) {
  const t = title.toLowerCase();
  if (/rebuild(ing)? your|existing engine|engine works|rebuild or replacement/i.test(t)) {
    return false;
  }
  return /used|reconditioned|rebuilt|remanufactured/i.test(t);
}

function conditionIconKey(title) {
  const t = title.toLowerCase();
  if (t.includes("reconditioned")) return "reconditioned";
  if (t.includes("rebuilt")) return "rebuilt";
  if (t.includes("remanufactured")) return "remanufactured";
  return "used";
}

function extractFirstLink(paragraphs) {
  for (const p of paragraphs) {
    const match = p.match(/\[([^\]]+)\]\(([^)]+)\)/);
    if (match) {
      return { label: match[1].trim(), href: match[2].trim() };
    }
  }
  return null;
}

function splitHeadingAccent(heading) {
  const text = String(heading || "").trim();
  if (!text) return { lead: "", accent: "" };

  const colon = text.indexOf(":");
  if (colon !== -1 && colon < text.length - 1) {
    return {
      lead: text.slice(0, colon + 1).trim(),
      accent: text.slice(colon + 1).trim(),
    };
  }
  const q = text.search(/\b(which|what|how)\b/i);
  if (q > 0) {
    return {
      lead: text.slice(0, q).trim(),
      accent: text.slice(q).trim(),
    };
  }
  return { lead: text, accent: "" };
}

/**
 * Always produce a blue accent when no specific pattern matched:
 * prefer trailing "in City…", otherwise the last two words.
 */
function fallbackHeadingAccent(heading) {
  const text = String(heading || "").trim();
  if (!text) return { lead: "", accent: "" };

  const inCity = text.match(/^(.*?)\s+(in\s+.+)$/i);
  if (inCity && inCity[1].trim().split(/\s+/).length >= 2) {
    return { lead: inCity[1].trim(), accent: inCity[2].trim() };
  }

  const words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 3) {
    return {
      lead: words.slice(0, -2).join(" "),
      accent: words.slice(-2).join(" "),
    };
  }
  if (words.length === 2) {
    return { lead: words[0], accent: words[1] };
  }
  return { lead: text, accent: "" };
}

function withAccentFallback(heading, preferred) {
  if (preferred?.accent) return preferred;
  return fallbackHeadingAccent(heading);
}

/**
 * S3 choice heading — blue second line is "Which Should You Choose?"
 * when the MD title is a short used/reconditioned/rebuilt line.
 */
function splitConditionHeading(heading) {
  const existing = splitHeadingAccent(heading);
  if (existing.accent) return existing;

  if (
    /used|reconditioned|rebuilt|remanufactured/i.test(heading) &&
    !/\?/.test(heading)
  ) {
    return {
      lead: `${heading.replace(/:?\s*$/, "").trim()}:`,
      accent: "Which Should You Choose?",
    };
  }
  return fallbackHeadingAccent(heading);
}

/** Parse markdown pipe table into headers + row cell arrays */
function parseGenericTable(body) {
  const lines = stripHtmlComments(body).split("\n");
  const tableStart = lines.findIndex((l) => l.trim().startsWith("|"));
  if (tableStart === -1) return { headers: [], rows: [], before: body, after: "" };

  // Allow blank lines between pipe rows (common in some city MD exports)
  let tableEnd = tableStart;
  while (tableEnd < lines.length) {
    const trimmed = lines[tableEnd].trim();
    if (trimmed.startsWith("|")) {
      tableEnd += 1;
      continue;
    }
    if (trimmed === "") {
      let look = tableEnd + 1;
      while (look < lines.length && lines[look].trim() === "") look += 1;
      if (look < lines.length && lines[look].trim().startsWith("|")) {
        tableEnd = look;
        continue;
      }
    }
    break;
  }

  const parseRow = (line) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const tableLines = lines
    .slice(tableStart, tableEnd)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"));

  const headers = tableLines.length ? parseRow(tableLines[0]) : [];
  // Skip header + markdown separator row (|---|---|)
  const dataLines = tableLines.slice(1).filter((line) => {
    const cells = parseRow(line);
    return !cells.every((c) => /^:?-{3,}:?$/.test(c) || c === "");
  });
  const rows = dataLines.map((line) => parseRow(line));

  return {
    headers,
    rows,
    before: lines.slice(0, tableStart).join("\n"),
    after: lines.slice(tableEnd).join("\n"),
  };
}

/**
 * S3 — Used / Reconditioned / Rebuilt choice section + comparison table.
 * Keeps all copy; synthesises cards from the table when H3 cards are absent.
 */
function parseConditionSection(section) {
  if (!section) return null;

  const tableParts = parseGenericTable(section.body);
  const beforeParts = (tableParts.before || section.body).split(/^###\s+/m);
  const intro = splitParagraphs(beforeParts[0] || "");

  const toCard = (rawCard) => {
    const nl = rawCard.indexOf("\n");
    const title = (nl === -1 ? rawCard : rawCard.slice(0, nl)).trim();
    const body = nl === -1 ? "" : rawCard.slice(nl + 1).trim();
    const paragraphs = splitParagraphs(body);
    return {
      title,
      paragraphs,
      link: extractFirstLink(paragraphs),
      icon: conditionIconKey(title),
    };
  };

  const beforeCards = beforeParts
    .slice(1)
    .map(toCard)
    .filter((c) => isConditionCardHeading(c.title));
  const beforeExtras = beforeParts
    .slice(1)
    .map(toCard)
    .filter((c) => !isConditionCardHeading(c.title))
    .map((c) => ({ title: c.title, paragraphs: c.paragraphs }));

  const afterH3Parts = (tableParts.after || "").split(/^###\s+/m);
  const afterIntro = splitParagraphs(afterH3Parts[0] || "").filter(
    (p) => !/^\|/.test(p.trim())
  );
  const afterBlocks = afterH3Parts.slice(1).map(toCard);
  const afterCards = afterBlocks.filter((c) => isConditionCardHeading(c.title));
  const afterExtras = afterBlocks
    .filter((c) => !isConditionCardHeading(c.title))
    .map((c) => ({ title: c.title, paragraphs: c.paragraphs }));

  let cards = [...beforeCards, ...afterCards];

  // Prefer Used / Reconditioned / Rebuilt order; keep remanufactured in table only for cards row
  const preferred = ["used", "reconditioned", "rebuilt"];
  cards = preferred
    .map((key) => cards.find((c) => c.icon === key))
    .filter(Boolean)
    .concat(cards.filter((c) => !preferred.includes(c.icon)))
    .filter(
      (c, i, arr) => arr.findIndex((x) => x.icon === c.icon) === i
    )
    .slice(0, 3);

  // Fallback: build 3 cards from comparison table when MD has no condition H3s
  if (cards.length === 0 && tableParts.rows.length) {
    cards = tableParts.rows
      .filter((cells) => {
        const label = (cells[0] || "").toLowerCase();
        return (
          /used|reconditioned|rebuilt/i.test(label) &&
          !/remanufactured/i.test(label)
        );
      })
      .slice(0, 3)
      .map((cells) => {
        const title = cells[0];
        const paragraphs = cells
          .slice(1)
          .map((c) => c.trim())
          .filter(Boolean);
        return {
          title,
          paragraphs,
          link: null,
          icon: conditionIconKey(title),
          fromTable: true,
        };
      });
  }

  const extraBlocks = [...beforeExtras, ...afterExtras];

  const { lead, accent } = splitConditionHeading(section.heading);

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro,
    cards,
    table: {
      headers: tableParts.headers,
      rows: tableParts.rows,
    },
    afterIntro,
    extraBlocks,
  };
}

function rebuildIconKey(title, index) {
  const t = title.toLowerCase();
  if (/works include|what should|machining|written scope|engine works/i.test(t))
    return "works";
  if (/rebuild or|buy a replacement|or buy|separate routes|replacement/i.test(t))
    return "compare";
  if (/rebuild|existing|already fitted|own-engine|assessment|inspect/i.test(t))
    return "rebuild";
  return ["rebuild", "works", "compare"][index % 3];
}

function rebuildCardTitleFromParagraph(text, index) {
  const t = text || "";
  if (
    /separate routes|own-engine rebuild assesses|rebuilt replacement is a different|does not automatically rebuild/i.test(
      t
    )
  ) {
    return "Rebuild or Buy a Replacement";
  }
  if (
    /own-engine assessment|strip-down and inspection|inspection charge and approval|beyond economical repair|still with the vehicle|inspect and rebuild that unit/i.test(
      t
    )
  ) {
    return "Rebuilding Your Existing Engine";
  }
  if (
    /written scope|engine works can include|cylinder-head work|specialist machining|diagnosed requirements|machining, reused/i.test(
      t
    )
  ) {
    return "Engine Works and Machining";
  }
  if (
    /initial estimate may change|before authorising work|agree the inspection charge/i.test(
      t
    )
  ) {
    return "Agree the Inspection Scope";
  }
  return [
    "Rebuilding Your Existing Engine",
    "Engine Works and Machining",
    "Rebuild or Buy a Replacement",
  ][index % 3];
}

function splitRebuildHeading(heading) {
  // "BMW Engine Rebuilding and Engine Works" → blue "and Engine Works" on next line
  const engineWorks = heading.match(/^(.*?)\s+(and\s+Engine\s+Works)\s*$/i);
  if (engineWorks && engineWorks[1].trim()) {
    return {
      lead: engineWorks[1].trim(),
      accent: engineWorks[2].trim(),
    };
  }
  const m = heading.match(/^(.*?)(\band\s+.+)$/i);
  if (m && m[1].trim()) {
    return { lead: m[1].trim(), accent: m[2].trim() };
  }
  return withAccentFallback(heading, splitHeadingAccent(heading));
}

function cardsFromRebuildParagraphs(paragraphs) {
  return (paragraphs || [])
    .map((p) => String(p || "").trim())
    .filter(Boolean)
    .slice(0, 3)
    .map((text, index) => {
      const title = rebuildCardTitleFromParagraph(text, index);
      return {
        title,
        paragraphs: [text],
        icon: rebuildIconKey(title, index),
      };
    });
}

/**
 * S4 — Engine rebuilding / engine works section.
 */
function parseRebuildSection(section) {
  if (!section) return null;

  const parts = stripHtmlComments(section.body).split(/^###\s+/m);
  let intro = splitParagraphs(parts[0] || "");
  let cards = parts.slice(1).map((raw, index) => {
    const nl = raw.indexOf("\n");
    const title = (nl === -1 ? raw : raw.slice(0, nl)).trim();
    const body = nl === -1 ? "" : raw.slice(nl + 1).trim();
    return {
      title,
      paragraphs: splitParagraphs(body),
      icon: rebuildIconKey(title, index),
    };
  });

  // Gateshead-style: one promoted twin H2 with several paras → fill the 3-card row
  if (
    cards.length === 1 &&
    cards[0].paragraphs.length >= 2 &&
    /rebuild|replacement|existing engine|engine works|machining|assessment/i.test(
      cards[0].title
    )
  ) {
    cards = cardsFromRebuildParagraphs(cards[0].paragraphs);
  }

  // Glasgow-style: prose-only rebuild H2 → keep first para as lede, rest as cards
  if (!cards.length && intro.length >= 2) {
    const bodyParas = intro.slice(1);
    intro = intro.slice(0, 1);
    cards = cardsFromRebuildParagraphs(bodyParas);
  }

  // Deduplicate titles if heuristics collide
  const seen = new Set();
  cards = cards.map((card, index) => {
    let title = card.title;
    if (seen.has(title.toLowerCase())) {
      title = [
        "Rebuilding Your Existing Engine",
        "Engine Works and Machining",
        "Rebuild or Buy a Replacement",
      ][index % 3];
    }
    seen.add(title.toLowerCase());
    return {
      ...card,
      title,
      icon: rebuildIconKey(title, index),
    };
  });

  const { lead, accent } = splitRebuildHeading(section.heading);

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro,
    cards,
  };
}

function costRowIcon(label) {
  const t = (label || "").toLowerCase();
  if (/vat|percent|tax/i.test(t)) return "vat";
  if (/deliver|transport|pallet|recovery/i.test(t)) return "delivery";
  if (/install|fitting|labour|labor/i.test(t)) return "install";
  if (/exchange|return|old-engine/i.test(t)) return "exchange";
  if (/further|additional|inspection|diagnos|testing/i.test(t)) return "clipboard";
  if (/includ|ancillar|component|parts/i.test(t)) return "parts";
  if (/warrant/i.test(t)) return "clipboard";
  if (/applicat|specif|condition|engine|rebuild|quotation/i.test(t)) return "engine";
  return "engine";
}

function splitCostHeading(heading) {
  // "How much does a BMW replacement engine cost in Aberdeen?"
  // "BMW Engine Replacement Costs in Middlesbrough"
  // → blue trailing "in City…" after cost/costs
  const inPlace = heading.match(/^(.*?\bcosts?)\s+(in\s+.+)$/i);
  if (inPlace && inPlace[1].trim()) {
    return { lead: inPlace[1].trim(), accent: inPlace[2].trim() };
  }
  const m = heading.match(/^(.*?)(\bcosts?\??\s*)$/i);
  if (m && m[1].trim()) {
    return { lead: m[1].trim(), accent: m[2].trim() };
  }
  const quotation = heading.match(/^(.*?)(\band\s+complete\s+quotation)\s*$/i);
  if (quotation && quotation[1].trim()) {
    return { lead: quotation[1].trim(), accent: quotation[2].trim() };
  }
  const repairCost = heading.match(
    /^(.*?)(\band\s+the\s+complete\s+repair\s+cost)\s*$/i
  );
  if (repairCost && repairCost[1].trim()) {
    return { lead: repairCost[1].trim(), accent: repairCost[2].trim() };
  }
  return withAccentFallback(heading, splitHeadingAccent(heading));
}

function splitCompatHeading(heading) {
  // "Engine identification and compatibility checks"
  // → last two words blue
  const compatChecks = heading.match(/^(.*?)\s+(compatibility\s+checks)\s*$/i);
  if (compatChecks && compatChecks[1].trim()) {
    return {
      lead: compatChecks[1].trim(),
      accent: compatChecks[2].trim(),
    };
  }
  const andCompat = heading.match(
    /^(.*?)(\band\s+(?:confirming\s+)?compatibility)\s*$/i
  );
  if (andCompat && andCompat[1].trim()) {
    return {
      lead: andCompat[1].trim(),
      accent: andCompat[2].trim(),
    };
  }
  const correct = heading.match(/^(Identifying the Correct)\s+(.+)$/i);
  if (correct) {
    return { lead: correct[1].trim(), accent: correct[2].trim() };
  }
  return withAccentFallback(heading, splitHeadingAccent(heading));
}

function isProvideCardHeading(title) {
  return /to provide|information to provide|details to provide/i.test(title);
}

function isMatchCardHeading(title) {
  return /needs matching|must be matched|what must be matched|what needs matching|must match/i.test(
    title
  );
}

function provideItemIcon(text, index) {
  const t = (text || "").toLowerCase();
  if (/registration|vin|postcode|delivery postcode/i.test(t)) return "car";
  if (/model|year|production|fuel|capacity|chassis|generation/i.test(t))
    return "calendar";
  if (/engine code|suffix|number|photograph|identif/i.test(t)) return "engine";
  if (/previous|replacement|conversion|modification|hybrid|48-volt/i.test(t))
    return "sync";
  if (/mechanic|diagnos|inspection|fault/i.test(t)) return "wrench";
  const order = ["car", "calendar", "engine", "sync", "wrench"];
  return order[index % order.length];
}

function matchItemIcon(text, index) {
  const t = (text || "").toLowerCase();
  if (/variant|part number|exact|assembly|complete engine/i.test(t))
    return "target";
  if (/electronic|emission|ancillar|sensor|wiring|ecu|turbo|fuel|cooling/i.test(
    t
  ))
    return "chip";
  if (/transfer|original parts|serviceable|mounts|sump|gearbox/i.test(t))
    return "layers";
  if (/diagnostic|coding|programming|software|approval|writing/i.test(t))
    return "laptop";
  const order = ["target", "chip", "layers", "laptop"];
  return order[index % order.length];
}

function isVinNoteSentence(text) {
  return /VIN identifies|fitted engine may need separate identification|VIN\b.{0,100}(?:original|factory) specification|VIN alone does not|currently fitted engine has never been changed|engine currently fitted has never been changed/i.test(
    text
  );
}

function isFooterNoteSentence(text) {
  if (isVinNoteSentence(text)) return true;
  return /VIN may be requested|registration describes everything|registration details help identify|may not describe an engine that has previously been replaced|matching (?:engine )?(?:code|family|codes).{0,50}(?:not|alone|does not)|not[, ]+(?:by itself|in itself).{0,30}(?:installation|fitment|approval)|obtain written supplier confirmation|get the proposed application|a matching engine code alone/i.test(
    text
  );
}

/** Pull VIN-note sentences out of paragraphs; return remaining copy intact. */
function extractVinNotes(paragraphs) {
  const vinNotes = [];
  const rest = [];

  for (const p of paragraphs) {
    const sentences = p
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const vinSents = [];
    const otherSents = [];
    for (const s of sentences) {
      if (isVinNoteSentence(s)) vinSents.push(s);
      else otherSents.push(s);
    }
    if (vinSents.length) vinNotes.push(vinSents.join(" "));
    if (otherSents.length) rest.push(otherSents.join(" "));
  }

  return { vinNotes, rest };
}

function stripGuideSentence(text) {
  return text
    .replace(
      /\s*Our\s+\[[^\]]+\]\([^)]+\)\s+provides[^.]*\.?/gi,
      ""
    )
    .replace(
      /\s*\[[^\]]*[Gg]uide[^\]]*\]\([^)]+\)[^.]*\.?/g,
      ""
    )
    .trim();
}

function extractGuideCta(text) {
  const match = text.match(/\[([^\]]*[Gg]uide[^\]]*)\]\(([^)]+)\)/);
  if (!match) return null;
  return { label: match[1].trim(), href: match[2].trim() };
}

/** Bullets if present; otherwise actionable sentences/paragraphs as list items */
function parseCompatListItems(body, iconFn) {
  const cleaned = stripHtmlComments(body || "");
  const bullets = [...cleaned.matchAll(/^[-*]\s+(.+)$/gm)].map((m) =>
    m[1].trim()
  );

  let rawItems = bullets;
  if (rawItems.length === 0) {
    const { rest } = extractVinNotes(
      splitParagraphs(cleaned).map(stripGuideSentence).filter(Boolean)
    );

    rawItems = [];
    for (const p of rest) {
      const sentences = p
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 28);
      if (sentences.length >= 2) {
        rawItems.push(...sentences);
      } else if (p) {
        rawItems.push(p);
      }
    }
  }

  return rawItems.map((text, index) => ({
    text,
    icon: iconFn(text, index),
  }));
}

function isProvideSentence(text) {
  return /^(Provide|Include|Add|Start with)\b|registration,? VIN|garage diagnosis|photographs of the (?:engine )?identification|engine code or number if known|mechanic's diagnostic|fault codes and photographs|tell the supplier and provide/i.test(
    text
  );
}

function isMatchSentence(text) {
  return /before paying|ask the supplier|check the complete|matching engine code|confirm which components|get the proposed|installation approval|coding or programming|must transfer|complete assembly will fit|written specification|relevant part numbers|compatibility extends|beyond the bare engine|check mounts|ancillary layout|written supplier confirmation|installer approval|donor with the same badge|obtain written|hybrid or mild-hybrid systems require|technical distinctions|familiar family names|not a substitute/i.test(
    text
  );
}

function synthesizeCompatFromProse(paragraphs) {
  const { vinNotes, rest } = extractVinNotes(paragraphs);
  const introSents = [];
  const provideSents = [];
  const matchSents = [];

  for (const p of rest) {
    const sentences = p
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const s of sentences) {
      if (isMatchSentence(s)) {
        matchSents.push(s);
      } else if (isProvideSentence(s)) {
        provideSents.push(s);
      } else if (matchSents.length > 0) {
        // Continue the matching checklist once it has started
        matchSents.push(s);
      } else if (provideSents.length > 0) {
        // Continue the provide checklist once it has started
        provideSents.push(s);
      } else {
        // Architecture / lead copy stays in the lede until a clear checklist cue
        introSents.push(s);
      }
    }
  }

  // Keep a short lead sentence above the cards when prose had no separate intro
  if (!introSents.length && provideSents.length > 1) {
    introSents.push(provideSents.shift());
  }

  return {
    intro: introSents.length ? [introSents.join(" ")] : [],
    provideParas: provideSents,
    matchParas: matchSents,
    vinNotes,
  };
}

/**
 * S6 — Engine codes / compatibility: two checklist cards + VIN note + CTA.
 */
function parseCompatibilitySection(section) {
  if (!section) return null;

  const parts = stripHtmlComments(section.body).split(/^###\s+/m);
  const introBlock = parts[0] || "";
  let { vinNotes: vinNote, rest: introRest } = extractVinNotes(
    splitParagraphs(introBlock)
  );
  let intro = introRest;

  let provideCard = null;
  let matchCard = null;
  let cta = null;

  const h3Blocks = parts.slice(1);
  for (const raw of h3Blocks) {
    const nl = raw.indexOf("\n");
    const title = (nl === -1 ? raw : raw.slice(0, nl)).trim();
    const body = nl === -1 ? "" : raw.slice(nl + 1).trim();
    if (!title) continue;

    // Skip model-list H3s that sometimes appear under identification headings
    if (/replacement engines$/i.test(title)) {
      continue;
    }

    const bodyParas = splitParagraphs(body);
    const pulled = extractVinNotes(bodyParas);
    if (pulled.vinNotes.length) vinNote = vinNote.concat(pulled.vinNotes);

    for (const p of bodyParas) {
      const foundCta = extractGuideCta(p);
      if (foundCta && !cta) cta = foundCta;
    }

    if (isProvideCardHeading(title) && !provideCard) {
      provideCard = {
        title,
        icon: "clipboard",
        items: parseCompatListItems(body, provideItemIcon),
      };
      // Keep non-list prose under the checklist (usually follows the VIN note)
      const leftovers = pulled.rest
        .map(stripGuideSentence)
        .filter(Boolean)
        .filter((p) => !/^[-*]\s+/m.test(p));
      if (leftovers.length) vinNote = vinNote.concat(leftovers);
    } else if (
      (isMatchCardHeading(title) || /technical distinctions/i.test(title)) &&
      !matchCard
    ) {
      matchCard = {
        title: isMatchCardHeading(title) ? title : "What Needs Matching?",
        icon: "gear",
        items: parseCompatListItems(body, matchItemIcon),
      };
    } else {
      // Promoted twin H2s (e.g. "Identifying the Correct Engine") → keep as prose
      intro = intro.concat(pulled.rest.map(stripGuideSentence).filter(Boolean));
    }
  }

  // Prose pages (and H3-only match cards): synthesise checklist cards from copy
  if (!provideCard || !matchCard) {
    const syn = synthesizeCompatFromProse(intro);
    intro = syn.intro;
    if (syn.vinNotes.length) {
      vinNote = vinNote.length ? vinNote.concat(syn.vinNotes) : syn.vinNotes;
    }
    if (!provideCard && syn.provideParas.length) {
      provideCard = {
        title: "Information to Provide",
        icon: "clipboard",
        items: syn.provideParas.map((text, index) => ({
          text,
          icon: provideItemIcon(text, index),
        })),
      };
    }
    if (!matchCard && syn.matchParas.length) {
      matchCard = {
        title: "What Needs Matching?",
        icon: "gear",
        items: syn.matchParas.map((text, index) => ({
          text,
          icon: matchItemIcon(text, index),
        })),
      };
    }
  }

  // Fallback VIN / footer note from remaining body if still empty
  if (vinNote.length === 0) {
    vinNote = extractVinNotes(splitParagraphs(section.body)).vinNotes.slice(
      0,
      1
    );
  }

  // Prefer guide CTA; keep first standalone markdown link as CTA otherwise
  if (!cta) {
    const link = extractFirstLink(splitParagraphs(section.body));
    if (link && /guide/i.test(link.label)) cta = link;
  }

  // Footer VIN note beside the CTA — never empty the section lede to fill it
  if (vinNote.length === 0) {
    const candidates = [];
    for (const p of [...intro, ...(matchCard?.items || []).map((i) => i.text)]) {
      const sentences = String(p)
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const s of sentences) {
        if (isFooterNoteSentence(s)) candidates.push(s);
      }
    }
    if (candidates.length) {
      vinNote = [candidates[candidates.length - 1]];
      const strippedIntro = intro
        .map((p) =>
          p
            .split(/(?<=[.!?])\s+/)
            .map((s) => s.trim())
            .filter((s) => !vinNote.some((n) => s === n))
            .join(" ")
        )
        .filter(Boolean);
      // Only dedupe from intro when other lede copy remains
      if (strippedIntro.length > 0) {
        intro = strippedIntro;
      }
      if (matchCard?.items?.length) {
        const filtered = matchCard.items.filter(
          (item) =>
            !vinNote.some((n) => item.text.includes(n) || n.includes(item.text))
        );
        if (filtered.length) {
          matchCard = { ...matchCard, items: filtered };
        }
      }
    } else if (intro.length) {
      // Copy a lead sentence into the footer; keep the lede intact
      const leadSent = intro[0]
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 40)[0];
      if (leadSent) {
        vinNote = [leadSent];
      }
    }
  }

  // If synthesis / footer logic still left the lede empty, rebuild one from cards
  if (!intro.length) {
    const fallback =
      provideCard?.items?.[0]?.text ||
      matchCard?.items?.[0]?.text ||
      vinNote[0] ||
      "";
    if (fallback) {
      intro = [fallback];
      if (provideCard?.items?.length && provideCard.items[0].text === fallback) {
        provideCard = {
          ...provideCard,
          items: provideCard.items.slice(1),
        };
        if (!provideCard.items.length) provideCard = null;
      }
    }
  }

  const { lead, accent } = splitCompatHeading(section.heading);

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro,
    provideCard,
    matchCard,
    vinNote,
    cta,
  };
}

function splitDeliveryHeading(heading, city = "") {
  if (city) {
    const re = new RegExp(
      `^(.*?)\\s+(in\\s+${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})\\s*$`,
      "i"
    );
    const m = heading.match(re);
    if (m) {
      return { lead: m[1].trim(), accent: m[2].trim() };
    }
  }
  const inCity = heading.match(/^(.*?)\s+(in\s+.+)$/i);
  if (inCity) {
    return { lead: inCity[1].trim(), accent: inCity[2].trim() };
  }
  return withAccentFallback(heading, { lead: heading, accent: "" });
}

function isDeliveryCardHeading(title) {
  return /delivery|garage or business|engine-only delivery/i.test(title) &&
    !/supply and fit|fitting\b/i.test(title);
}

function isFitCardHeading(title) {
  return /supply and fit|engine supply and fit|fitting/i.test(title);
}

function deliveryItemIcon(text, index) {
  const t = (text || "").toLowerCase();
  if (/postcode|contact|address|location|receiving/i.test(t)) return "pin";
  if (/specification|mechanic|consignment|approval|receive/i.test(t)) return "layers";
  if (/pallet|access|unload|handling|packaging|tail-lift/i.test(t)) return "pallet";
  if (/damage|missing|discrepancy|inspect|report/i.test(t)) return "shield";
  if (/dispatch|delivery expectation|exchange|calendar|window|lead time/i.test(t))
    return "calendar";
  const order = ["pin", "layers", "pallet", "shield", "calendar"];
  return order[index % order.length];
}

function fitItemIcon(text, index) {
  const t = (text || "").toLowerCase();
  if (/state|need|fitting in|replacement and fitting|say so/i.test(t)) return "wrench";
  if (/installation|workshop|collection|located|available/i.test(t)) return "pin";
  if (/transport|vehicle|completion|scope|address/i.test(t)) return "car";
  if (/trusted mechanic|engine-only|arrange fitting|separately/i.test(t)) return "gear";
  const order = ["wrench", "pin", "car", "gear"];
  return order[index % order.length];
}

function isDeliveryCtaResidue(text) {
  return /for other vehicle makes|for wider location information|see our |city hub is not proof/i.test(
    text || ""
  );
}

function parseDeliveryListItems(body, iconFn) {
  const cleaned = stripHtmlComments(body || "");
  const bullets = [...cleaned.matchAll(/^[-*]\s+(.+)$/gm)].map((m) =>
    m[1].trim()
  );

  let rawItems = bullets;
  if (rawItems.length === 0) {
    rawItems = [];
    for (const p of splitParagraphs(cleaned)) {
      const plain = p.replace(/\[[^\]]+\]\([^)]+\)/g, (m) => {
        const label = m.match(/\[([^\]]+)\]/);
        return label ? label[1] : "";
      }).trim();
      if (!plain) continue;
      const sentences = plain
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 24);
      if (sentences.length >= 2) rawItems.push(...sentences);
      else rawItems.push(plain);
    }
  }

  return rawItems.map((text, index) => ({
    text,
    icon: iconFn(text, index),
  }));
}

function synthesizeDeliveryFromProse(paragraphs) {
  const intro = [];
  const deliveryParas = [];
  const fitParas = [];

  for (const p of paragraphs) {
    const sentences = p
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const s of sentences) {
      if (
        /supply and fit|fitting is offered|need .{0,40}fitting|installation is available|vehicle collection|trusted mechanic|engine-only quotation|fit engines elsewhere|fitting at a different|carry out fitting|ask whether installation/i.test(
          s
        )
      ) {
        fitParas.push(s);
      } else if (
        /deliver|postcode|pallet|unload|garage|receiving|consignment|dispatch|freight|access|packaging|damage|tail-lift/i.test(
          s
        ) &&
        intro.length >= 1
      ) {
        deliveryParas.push(s);
      } else if (intro.length < 2 && deliveryParas.length === 0 && fitParas.length === 0) {
        intro.push(s);
      } else if (fitParas.length > 0) {
        fitParas.push(s);
      } else {
        deliveryParas.push(s);
      }
    }
  }

  if (!intro.length && deliveryParas.length > 1) {
    intro.push(deliveryParas.shift());
  }

  return {
    intro: intro.length ? [intro.join(" ")] : [],
    deliveryParas,
    fitParas,
  };
}

/**
 * S7 — Delivery and fitting: two checklist cards + city tip + CTA.
 */
function parseDeliverySection(section, city = "") {
  if (!section) return null;

  const parts = stripHtmlComments(section.body).split(/^###\s+/m);
  let intro = splitParagraphs(parts[0] || "");

  let deliveryCard = null;
  let fitCard = null;
  let cta = null;
  const leftoverParas = [];

  for (const raw of parts.slice(1)) {
    const nl = raw.indexOf("\n");
    const title = (nl === -1 ? raw : raw.slice(0, nl)).trim();
    const body = nl === -1 ? "" : raw.slice(nl + 1).trim();
    if (!title || title.length < 3) continue;
    // Skip FAQ-style H3s accidentally nested under some pages
    if (/^(can i|do you|what |how |is a |does )/i.test(title)) continue;

    for (const p of splitParagraphs(body)) {
      const link = p.match(/\[([^\]]+)\]\(([^)]+)\)/);
      if (link && /engine options|replacement engine options|reconditioned engines/i.test(link[1])) {
        if (!cta) cta = { label: link[1].trim(), href: link[2].trim() };
      }
    }

    // Placeholder headings like `{brand} Engine Supply and Fit` still carry useful body copy
    const effectiveTitle = /^\{/.test(title)
      ? /supply and fit|fitting/i.test(title)
        ? "Engine Supply and Fit"
        : /delivery/i.test(title)
          ? "Delivery to Your Garage"
          : ""
      : title;
    if (!effectiveTitle && body.trim()) {
      leftoverParas.push(...splitParagraphs(body));
      continue;
    }
    if (!effectiveTitle) continue;

    if (isDeliveryCardHeading(effectiveTitle) && !deliveryCard) {
      const items = parseDeliveryListItems(body, deliveryItemIcon).filter(
        (it) => !isDeliveryCtaResidue(it.text)
      );
      if (items.length) {
        deliveryCard = {
          title: effectiveTitle,
          icon: "truck",
          items,
        };
      } else {
        leftoverParas.push(...splitParagraphs(body));
      }
    } else if (isFitCardHeading(effectiveTitle) && !fitCard) {
      if (/engine-only delivery or supply and fit/i.test(effectiveTitle) && !deliveryCard) {
        const items = parseDeliveryListItems(body, deliveryItemIcon).filter(
          (it) => !isDeliveryCtaResidue(it.text)
        );
        const deliveryItems = [];
        const fitItems = [];
        for (const it of items) {
          if (
            /supply and fit|installation is available|workshop|vehicle collection|fitting price|fitting is offered/i.test(
              it.text
            )
          ) {
            fitItems.push({ ...it, icon: fitItemIcon(it.text, fitItems.length) });
          } else {
            deliveryItems.push({
              ...it,
              icon: deliveryItemIcon(it.text, deliveryItems.length),
            });
          }
        }
        if (deliveryItems.length) {
          deliveryCard = {
            title: "Engine-Only Delivery",
            icon: "truck",
            items: deliveryItems,
          };
        }
        if (fitItems.length) {
          fitCard = {
            title: "Supply and Fit",
            icon: "wrench",
            items: fitItems,
          };
        }
      } else {
        const items = parseDeliveryListItems(body, fitItemIcon).filter(
          (it) => !isDeliveryCtaResidue(it.text)
        );
        if (items.length) {
          fitCard = {
            title: effectiveTitle,
            icon: "wrench",
            items,
          };
        }
      }
    } else if (body.trim()) {
      leftoverParas.push(...splitParagraphs(body));
    }
  }

  if (!deliveryCard || !fitCard) {
    const syn = synthesizeDeliveryFromProse([...intro, ...leftoverParas]);
    intro = syn.intro;
    if (!deliveryCard && syn.deliveryParas.length) {
      deliveryCard = {
        title: city
          ? `Delivery to Your ${city} Garage`
          : "Delivery to Your Garage",
        icon: "truck",
        items: syn.deliveryParas.map((text, index) => ({
          text,
          icon: deliveryItemIcon(text, index),
        })),
      };
    }
    if (!fitCard && syn.fitParas.length) {
      fitCard = {
        title: "Engine Supply and Fit",
        icon: "wrench",
        items: syn.fitParas.map((text, index) => ({
          text,
          icon: fitItemIcon(text, index),
        })),
      };
    }
  }

  // CTA from whole section if not found in cards
  if (!cta) {
    const link = extractFirstLink(splitParagraphs(section.body));
    if (
      link &&
      /engine options|replacement engine|reconditioned engines|guide/i.test(
        link.label
      )
    ) {
      cta = link;
    }
  }

  const cityLabel = city || "Your city";
  const tip = `${cityLabel}: Request delivery to your address or garage, or ask about a supply-and-fit option with a trusted workshop.`;

  const { lead, accent } = splitDeliveryHeading(section.heading, city);

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro,
    deliveryCard,
    fitCard,
    tip,
    city: cityLabel,
    cta,
  };
}

function splitBeforeReplaceHeading(heading) {
  const accentMatch = heading.match(
    /\b(Engine Is Replaced|Replacement Is Installed|Is Installed|Is Replaced|Is Removed|Installation|a Failed .+|the Original .+)$/i
  );
  if (accentMatch && accentMatch.index > 0) {
    return {
      lead: heading.slice(0, accentMatch.index).trim(),
      accent: accentMatch[1].trim(),
    };
  }
  const before = heading.match(/^(Before(?:\s+Your)?(?:\s+\S+)?)\s+(.+)$/i);
  if (before) {
    return { lead: before[1].trim(), accent: before[2].trim() };
  }
  return withAccentFallback(heading, splitHeadingAccent(heading));
}

function beforeCardTitle(text, index) {
  const t = (text || "").toLowerCase();
  if (/component list|fitting conditions|extra expenditure|additional parts|who approves|fitting details/i.test(t)) {
    return "Provide fitting details";
  }
  if (/quotation|invoices|warranty documents|keep the|records together|paperwork|delivery records/i.test(t)) {
    return "Keep your records";
  }
  if (/cooling|oil supply|turbo|fuel equipment|contamination|lubrication|intake|exhaust after-treatment|key systems|checks depend|related systems/i.test(t)) {
    return "Check key systems";
  }
  if (/why the original|establish why|likely cause|diagnos(?:is|ing|ed)|cause of (?:the )?(?:original )?failure|investigate(?:ing)? the original failure/i.test(t)) {
    return "Confirm the cause of engine failure";
  }
  const defaults = [
    "Confirm the cause of engine failure",
    "Check key systems",
    "Provide fitting details",
    "Keep your records",
  ];
  return defaults[index % defaults.length];
}

function beforeCardIcon(title, index) {
  const t = (title || "").toLowerCase();
  if (/cause|failure|diagnos/i.test(t)) return "diagnose";
  if (/key systems|check/i.test(t)) return "systems";
  if (/fitting|provide/i.test(t)) return "clipboard";
  if (/records|keep/i.test(t)) return "records";
  const order = ["diagnose", "systems", "clipboard", "records"];
  return order[index % order.length];
}

/**
 * S8 — Before the engine is replaced: intro + checklist cards.
 * Keep full MD copy — never truncate card bodies.
 */
function parseBeforeReplaceSection(section) {
  if (!section) return null;

  const paragraphs = splitParagraphs(stripHtmlComments(section.body));
  if (!paragraphs.length) return null;

  let intro = [];
  let cards = [];

  const toCard = (text, index) => {
    const title = beforeCardTitle(text, index);
    return {
      title,
      text,
      icon: beforeCardIcon(title, index),
    };
  };

  if (paragraphs.length >= 2) {
    // Full first paragraph stays in the lede (matches ref)
    intro = [paragraphs[0]];
    const body = paragraphs.slice(1);

    // Prefer one card per body paragraph (classic 3–4 para MD)
    cards = body.map((p, i) => toCard(p, i));

    // Diagnosis theme from intro → first card when under 4
    const introSents = paragraphs[0]
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const diagnosis = introSents
      .slice(1)
      .find((s) =>
        /diagnos|failed|mechanic|cause|investigate|original failure/i.test(s)
      );
    if (
      diagnosis &&
      cards.length < 4 &&
      !cards.some((c) => c.text.includes(diagnosis))
    ) {
      cards.unshift(toCard(diagnosis, 0));
    }

    // Still short? explode longest body paras into sentence cards
    if (cards.length < 4) {
      const expanded = [];
      for (const c of cards) {
        if (expanded.length >= 4) {
          expanded[3] = {
            ...expanded[3],
            text: `${expanded[3].text} ${c.text}`.trim(),
          };
          continue;
        }
        const sents = c.text
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 40);
        if (sents.length >= 2 && expanded.length + sents.length <= 5) {
          for (const s of sents) {
            if (expanded.length >= 4) {
              expanded[3] = {
                ...expanded[3],
                text: `${expanded[3].text} ${s}`.trim(),
              };
            } else {
              expanded.push(toCard(s, expanded.length));
            }
          }
        } else {
          expanded.push(c);
        }
      }
      cards = expanded.slice(0, 4);
    }

    // Cap + retitle so icons/order stay consistent
    cards = cards.slice(0, 4).map((c, i) => {
      const title = beforeCardTitle(c.text, i);
      return { ...c, title, icon: beforeCardIcon(title, i) };
    });
  } else {
    const sentences = paragraphs[0]
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 20);
    intro = sentences.slice(0, Math.min(2, sentences.length));
    const rest = sentences.slice(intro.length);
    const groups = [];
    for (const s of rest) {
      if (groups.length >= 4) {
        groups[3] = `${groups[3]} ${s}`.trim();
      } else {
        groups.push(s);
      }
    }
    cards = groups.map((s, i) => toCard(s, i));
  }

  const { lead, accent } = splitBeforeReplaceHeading(section.heading);

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro: intro.filter(Boolean),
    cards,
  };
}

/** Accent "Engine Finders" at the end of compare headings */
function splitCompareQuotesHeading(heading) {
  const match = heading.match(/^(.*?)\s+(Engine Finders)\s*$/i);
  if (match) {
    return { lead: match[1].trim(), accent: match[2].trim() };
  }
  return withAccentFallback(heading, { lead: heading, accent: "" });
}

const DEFAULT_COMPARE_STEPS = [
  { label: "Contact relevant suppliers", icon: "chat" },
  { label: "Share your vehicle details", icon: "layers" },
  { label: "Compare prices and terms", icon: "scale" },
  { label: "Confirm supply, fitting and warranty", icon: "shield" },
];

const ABOUT_US_HREF = "https://enginefinders.co.uk/about-us";

/**
 * S9 — Compare quotes through Engine Finders.
 * Keeps full MD prose; merges empty shell + follow-on helper H2 when needed.
 */
function parseCompareQuotesSection(section, fallbackBodySection) {
  if (!section && !fallbackBodySection) return null;

  let heading = section?.heading || fallbackBodySection?.heading || "";
  let body = section?.body || "";

  // Empty shell (e.g. Gateshead) → use the next "How Engine Finders Helps…" body
  if (stripHtmlComments(body).length < 40 && fallbackBodySection?.body) {
    body = fallbackBodySection.body;
    if (!/through engine finders/i.test(heading) && fallbackBodySection.heading) {
      // Keep the public Compare… heading when present
      heading = section?.heading || fallbackBodySection.heading;
    }
  }

  const cleaned = stripHtmlComments(body);
  const paragraphs = splitParagraphs(cleaned).filter((p) => {
    if (/^#{1,3}\s/.test(p)) return false;
    if (/^[-*]\s/.test(p)) return false;
    if (/^\d+\.\s+\*\*/.test(p)) return false;
    if (/^</.test(p)) return false;
    // Drop bare H3 leftovers that slipped into paragraph split
    if (p.length < 12) return false;
    return true;
  });

  // Prefer about-us CTA from copy; always fall back so the button never disappears
  let ctaLabel = "About Engine Finders";
  let ctaHref = ABOUT_US_HREF;
  const aboutMatch = cleaned.match(
    /\[([^\]]*(?:Engine Finders|about)[^\]]*)\]\((https?:\/\/[^)]*about-us[^)]*)\)/i
  );
  if (aboutMatch) {
    const rawLabel = aboutMatch[1].trim();
    ctaLabel = /^about\b/i.test(rawLabel)
      ? "About Engine Finders"
      : /^how\b/i.test(rawLabel)
        ? "About Engine Finders"
        : rawLabel.replace(/^about\s+/i, "About ").replace(/^\w/, (c) => c.toUpperCase());
    if (!/^about engine finders$/i.test(ctaLabel)) {
      ctaLabel = "About Engine Finders";
    }
    ctaHref = aboutMatch[2].trim();
  }

  const { lead, accent } = splitCompareQuotesHeading(heading);

  // Derive step labels from prose when clear cues exist; otherwise keep ref defaults
  const joined = paragraphs.join(" ");
  const steps = DEFAULT_COMPARE_STEPS.map((step) => ({ ...step }));
  if (!/contact|respond|suppliers may/i.test(joined)) {
    // keep defaults — most pages still match
  }

  if (!heading && !paragraphs.length) return null;

  return {
    heading,
    headingLead: lead || heading,
    headingAccent: accent || "Engine Finders",
    intro: paragraphs,
    steps,
    cta: {
      label: ctaLabel,
      href: ctaHref,
    },
  };
}

/** Accent trailing "Engine Guides" / "Further Reading" style endings */
function splitGuidesHeading(heading) {
  if (/^(Further Reading|Engine Guides)$/i.test(heading.trim())) {
    return { lead: "", accent: heading.trim() };
  }
  const match = heading.match(
    /^(.*?)\s+((?:Engine )?Guides|Further Reading|Further reading)\s*$/i
  );
  if (match && match[1].trim()) {
    return { lead: match[1].trim(), accent: match[2].trim() };
  }
  const buying = heading.match(/^(.*?)\s+(and further reading)\s*$/i);
  if (buying) {
    return { lead: buying[1].trim(), accent: buying[2].trim() };
  }
  return withAccentFallback(heading, { lead: heading, accent: "" });
}

const DEFAULT_GUIDES_NOTE =
  "A guide is background information. The vehicle diagnosis and proposed replacement still require individual confirmation.";

/**
 * S10 — Buying / engine guides: intro, guide link cards, disclaimer note.
 * Keeps every MD link; never drops guide titles or the footer note when present.
 */
function parseGuidesSection(section, { brand, modelImages = [] } = {}) {
  if (!section) return null;

  const cleaned = stripHtmlComments(section.body);
  if (!cleaned.trim()) return null;

  const paragraphs = splitParagraphs(cleaned);
  const linkMatches = [
    ...cleaned.matchAll(
      /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)([^\n]*)/g
    ),
  ];

  const cards = diversifyCardImages(
    brand,
    linkMatches
      .map((m, i) => {
        const title = m[1].trim();
        const href = m[2].trim();
        // Skip about-us / pure service CTAs that belong in S9
        if (/about-us/i.test(href)) return null;
        const trailing = (m[3] || "")
          .replace(/^[\s.:–—-]+/, "")
          .replace(/\s*—\s*.*$/, "")
          .trim();
        return {
          title,
          href,
          blurb: trailing.length > 25 ? trailing : "",
          image: resolveGuideCardImage(brand, i, modelImages),
          ctaLabel: "Read the Guide",
        };
      })
      .filter(Boolean)
  );

  const plainParas = paragraphs.filter(
    (p) =>
      !/^[-*]\s/.test(p) &&
      !/^\d+\./.test(p) &&
      !/\[[^\]]+\]\(https?:\/\//.test(p) &&
      p.length > 15
  );

  const intro =
    plainParas.find((p) =>
      /use these resources|prepare questions|resources (below|can help)|marque-specific resources|online buying guides can help/i.test(
        p
      )
    ) ||
    plainParas[0] ||
    (cards.length
      ? "Use these resources to prepare questions for the supplier and your mechanic:"
      : "");

  const note =
    plainParas.find(
      (p) =>
        p !== intro &&
        /guide is background|background information|not (a )?fitment|does not confirm|does not replace|supporting information|background reading|not a substitute|individual confirmation|check that the article|wider model coverage|do not treat planned/i.test(
          p
        )
    ) ||
    plainParas.find(
      (p) =>
        p !== intro &&
        /diagnosis|confirmation|fitment|substitute/i.test(p)
    ) ||
    DEFAULT_GUIDES_NOTE;

  let safeIntro = intro;
  let safeNote = note;
  if (safeIntro === safeNote && cards.length) {
    safeIntro =
      "Use these resources to prepare questions for the supplier and your mechanic:";
    safeNote = DEFAULT_GUIDES_NOTE;
  }

  const { lead, accent } = splitGuidesHeading(section.heading);

  // FAQ shells wrongly titled as further reading — skip
  if (!cards.length && /^###\s+/m.test(cleaned)) return null;

  if (!cards.length && !safeIntro) return null;

  return {
    heading: section.heading,
    headingLead: lead || (accent ? "" : section.heading),
    headingAccent: accent,
    intro: safeIntro,
    cards,
    note: safeNote || DEFAULT_GUIDES_NOTE,
  };
}

function slugBrandFromPath(relativePath) {
  const base = path.basename(relativePath, ".md");
  if (/^land-rover/i.test(base)) return "Land Rover";
  if (/^mercedes/i.test(base)) return "Mercedes-Benz";
  if (/^jaguar/i.test(base)) return "Jaguar";
  if (/^bmw/i.test(base)) return "BMW";
  const token = base.split("-engines-")[0] || base.split("-")[0];
  return token
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function splitRequestQuoteHeading(heading) {
  const m = heading.match(
    /^(Request Your|Request your|Request a|Request)\s+(.+)$/i
  );
  if (m) {
    return { lead: "Request Your", accent: m[2].trim() };
  }
  const howTo = heading.match(/^(How to request)\s+(.+)$/i);
  if (howTo) {
    return { lead: howTo[1].trim(), accent: howTo[2].trim() };
  }
  const how = heading.match(/^(How the)\s+(.+)$/i);
  if (how) {
    return { lead: how[1], accent: how[2].trim() };
  }
  return withAccentFallback(heading, { lead: heading, accent: "" });
}

function requestStepIcon(title, index) {
  const t = (title || "").toLowerCase();
  if (/vehicle|location|identif|registration|postcode|delivery details/i.test(t))
    return "car";
  if (/work|engine you need|route|service|explain|describe|required/i.test(t))
    return "wrench";
  if (/review|compare|replies|responses|supplier/i.test(t)) return "clipboard";
  if (/confirm|arrange|directly|order/i.test(t)) return "handshake";
  return ["car", "wrench", "clipboard", "handshake"][index % 4];
}

function sanitizeRequestStepText(text) {
  return stripEmptyHtmlAnchors(text)
    .replace(/\n+/g, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^\*\*\s*/, "")
    .replace(/\s*\*\*$/, "")
    .trim();
}

/**
 * S11 — Request quote: intro + 4 steps + form meta (brand/city/models).
 * Supports ### steps, **1. Title.** body, and 1. **Title.** body.
 */
function parseRequestQuoteSection(section, introSection, meta = {}) {
  if (!section && !introSection) return null;

  const heading = section?.heading || introSection?.heading || "";
  const cleaned = stripEmptyHtmlAnchors(stripHtmlComments(section?.body || ""));
  const steps = [];

  // Shape A: ### 1. Title
  const h3Parts = cleaned.split(/^###\s+/m).slice(1);
  if (h3Parts.length >= 2) {
    for (const raw of h3Parts) {
      const nl = raw.indexOf("\n");
      const rawTitle = (nl === -1 ? raw : raw.slice(0, nl)).trim();
      const body = (nl === -1 ? "" : raw.slice(nl + 1)).trim();
      const title = rawTitle.replace(/^\d+\.\s*/, "").trim();
      const text = sanitizeRequestStepText(splitParagraphs(body).join(" "));
      if (!title) continue;
      steps.push({
        title,
        text,
        icon: requestStepIcon(title, steps.length),
      });
    }
  }

  // Shape B: **1. Title.** body  OR  1. **Title.** body
  if (steps.length < 2) {
    const patterns = [
      /(?:^|\n)\s*\*\*(\d+)\.\s*(.+?)\*\*\s*([\s\S]*?)(?=(?:\n\s*\*\*\d+\.)|$)/g,
      /(?:^|\n)\s*(\d+)\.\s*\*\*(.+?)\*\*\.?\s*([\s\S]*?)(?=(?:\n\s*\d+\.\s*\*\*)|$)/g,
    ];
    for (const lineRe of patterns) {
      let m;
      while ((m = lineRe.exec(cleaned)) !== null) {
        const title = m[2].replace(/\.$/, "").trim();
        const text = sanitizeRequestStepText(m[3]);
        if (!title) continue;
        steps.push({
          title,
          text,
          icon: requestStepIcon(title, steps.length),
        });
      }
      if (steps.length >= 2) break;
    }
  }

  // Fallback: split plain numbered paragraphs
  if (steps.length < 2) {
    const paras = splitParagraphs(cleaned).filter(
      (p) => !/^</.test(p) && !/^#/.test(p)
    );
    for (const p of paras) {
      const match = p.match(
        /^(?:\*\*)?(\d+)\.\s*(?:\*\*)?(.+?)(?:\*\*)?\.\s*(.+)$/
      );
      if (match) {
        steps.push({
          title: match[2].trim(),
          text: sanitizeRequestStepText(match[3]),
          icon: requestStepIcon(match[2], steps.length),
        });
      }
    }
  }

  const capped = steps.slice(0, 4).map((s, i) => ({
    ...s,
    title: stripEmptyHtmlAnchors(s.title),
    text: sanitizeRequestStepText(s.text),
    icon: requestStepIcon(s.title, i),
  }));

  let intro = "";
  if (introSection?.body) {
    const introParas = splitParagraphs(
      stripEmptyHtmlAnchors(stripHtmlComments(introSection.body))
    ).filter(
      (p) =>
        !/^</.test(p) &&
        !/^\[/.test(p) &&
        !/^#engine-quote/i.test(p) &&
        p.length > 30
    );
    intro = introParas[0] || "";
  }
  if (!intro) {
    const brand = meta.brand || "replacement";
    const cityLabel = meta.city || "your area";
    intro = `Get in touch with relevant ${brand} suppliers serving ${cityLabel}. Provide a few details and receive suitable engine options to compare.`;
  }

  const { lead, accent } = splitRequestQuoteHeading(heading);
  if (!heading && !capped.length) return null;

  const modelOptions = Array.isArray(meta.models)
    ? meta.models
        .flatMap((m) =>
          String(m)
            .split(/[·•,]/)
            .map((s) => s.trim())
            .filter(Boolean)
        )
        .slice(0, 12)
    : [];

  return {
    heading,
    headingLead: lead || heading,
    headingAccent: accent,
    intro,
    steps: capped,
    brand: meta.brand || "Your Brand",
    city: meta.city || "",
    models: modelOptions,
    engineOptions: [
      "Used Engine",
      "Reconditioned Engine",
      "Rebuilt / Supply & Fit",
      "Own-engine rebuild assessment",
    ],
  };
}

/**
 * S12 — FAQ: ### question headings + answer paragraphs.
 */
function parseFaqSection(section) {
  if (!section) return null;

  const cleaned = stripHtmlComments(section.body);
  if (!cleaned.trim()) return null;

  const parts = cleaned.split(/^###\s+/m).slice(1);
  const items = parts
    .map((raw) => {
      const nl = raw.indexOf("\n");
      const question = (nl === -1 ? raw : raw.slice(0, nl)).trim();
      const answerBody = nl === -1 ? "" : raw.slice(nl + 1).trim();
      const answer = splitParagraphs(answerBody)
        .filter((p) => !/^</.test(p) && !/^\[Compare|^\[Request/i.test(p))
        .join("\n\n")
        .trim();
      if (!question || !answer) return null;
      return { question, answer };
    })
    .filter(Boolean);

  // Fallback: **Question?** Answer on following lines
  if (!items.length) {
    const blocks = cleaned.split(/\n(?=\*\*[^*?]+\?\*\*)/);
    for (const block of blocks) {
      const m = block.match(/^\*\*([^*?]+\?)\*\*\s*([\s\S]*)$/);
      if (!m) continue;
      const answer = splitParagraphs(m[2].trim()).join("\n\n").trim();
      if (answer) items.push({ question: m[1].trim(), answer });
    }
  }

  if (!items.length) return null;

  const faqHeading = section.heading || "Frequently Asked Questions";
  const { lead, accent } = withAccentFallback(
    faqHeading,
    splitHeadingAccent(faqHeading)
  );

  return {
    heading: faqHeading,
    headingLead: lead,
    headingAccent: accent,
    items,
  };
}

/**
 * S5 — How much / cost guide section + checklist table + CTA.
 * @param {object|null} section
 * @param {Array} services - hero service cards (for rebuilt price callout)
 */
function parseCostSection(section, services = []) {
  if (!section) return null;

  const tableParts = parseGenericTable(section.body);
  const before = splitParagraphs(tableParts.before || "");
  const afterRaw = splitParagraphs(tableParts.after || "").filter(
    (p) => !/^\|/.test(p.trim())
  );

  let cta = null;
  const after = [];
  for (const p of afterRaw) {
    const ctaMatch = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (ctaMatch && !cta) {
      cta = { label: ctaMatch[1].trim(), href: ctaMatch[2].trim() };
    } else {
      after.push(p);
    }
  }

  const intro = before.slice(0, 1);

  // Footer note sits LEFT of the CTA (e.g. "For used or reconditioned options...")
  const footerFromAfter = after.filter((p) =>
    /for used or reconditioned|strip-down may change|provisional and who authorises/i.test(
      p
    )
  );
  let footerNote =
    footerFromAfter.length > 0 ? footerFromAfter : before.slice(1);

  // Right info box: remaining after-table copy, else spare before-table notes
  let infoParagraphs = after.filter((p) => !footerFromAfter.includes(p));

  // Build a clear rebuilt-price lead from hero hooks when MD has no £ callout
  const rebuiltService = services.find((s) =>
    /rebuilt/i.test(s.title || "")
  );
  const rebuiltHook = rebuiltService?.items?.[0] || null;
  let infoLead = null;
  if (rebuiltHook?.price) {
    const hasPriceInMd = infoParagraphs.some((p) =>
      /£\s*[\d,]+|pounds/i.test(p)
    );
    if (!hasPriceInMd) {
      infoLead = `The ${rebuiltHook.price} rebuilt supply-and-fit reference applies to selected ${rebuiltHook.name} applications and an agreed baseline scope.`;
    }
  }

  // If still empty, keep any leftover before-table notes in the info box
  if (
    infoParagraphs.length === 0 &&
    before.length > 1 &&
    footerFromAfter.length > 0
  ) {
    infoParagraphs = before.slice(1);
  }

  // If the table had no trailing copy, promote spare before-table notes into the info box
  // so the right-hand card still appears on quotation-style pages.
  if (infoParagraphs.length === 0 && before.length > 1) {
    infoParagraphs = before.slice(1);
    if (footerFromAfter.length === 0) {
      footerNote = [];
    }
  }

  const rows = tableParts.rows
    .filter((cells) => (cells[0] || "").trim().length > 0)
    .map((cells) => ({
      item: cells[0] || "",
      detail: cells.slice(1).join(" ").trim(),
      icon: costRowIcon(cells[0] || ""),
      cells,
    }));

  const { lead, accent } = splitCostHeading(section.heading);

  return {
    heading: section.heading,
    headingLead: lead,
    headingAccent: accent,
    intro,
    footerNote,
    headers: tableParts.headers,
    rows,
    infoLead,
    infoParagraphs,
    cta,
  };
}

/**
 * Merge related H2 blocks that some city MDs split apart
 * (empty duplicate headings, cost intro + checklist table, etc.).
 * Keeps document order; optionally promotes secondary headings to H3.
 */
function mergeMatchedSections(matches, { promoteHeadings = true } = {}) {
  const usable = (matches || []).filter(
    (s) => s && (String(s.body || "").trim() || String(s.heading || "").trim())
  );
  if (!usable.length) return null;

  // Keep source document order so split sections stay coherent
  const withBody = usable.filter((s) => String(s.body || "").trim().length > 0);
  const headingSource =
    withBody.find((s) => String(s.heading || "").trim().length > 0) ||
    usable[0];

  const chunks = [];
  for (const s of usable) {
    const body = String(s.body || "").trim();
    if (!body) continue;
    if (chunks.some((c) => c.includes(body))) continue;

    const heading = String(s.heading || "").trim();
    const sameHeading =
      heading &&
      headingSource.heading &&
      heading.toLowerCase() === String(headingSource.heading).toLowerCase();
    const hasOwnH3 = /^###\s+/m.test(body);
    const isFirstChunk = chunks.length === 0;

    if (
      promoteHeadings &&
      !isFirstChunk &&
      heading &&
      !sameHeading &&
      !hasOwnH3 &&
      body.length > 60
    ) {
      chunks.push(`### ${toHeadingTitleCase(heading)}\n\n${body}`);
    } else {
      chunks.push(body);
    }
  }

  return {
    heading: toHeadingTitleCase(
      headingSource.heading || usable[0].heading
    ),
    body: chunks.join("\n\n"),
  };
}

function claimSections(claimed, sections, matches) {
  for (const s of matches || []) {
    const idx = sections.indexOf(s);
    if (idx >= 0) claimed.add(idx);
  }
}

function takeMergedSection(sections, claimed, predicate, options) {
  const matches = sections.filter(
    (s, idx) => !claimed.has(idx) && predicate(s, idx)
  );
  const merged = mergeMatchedSections(matches, options);
  claimSections(claimed, sections, matches);
  return merged;
}

/**
 * Parse a brand–city MD file.
 * - Editorial metadata (above PAGE COPY START) → SEO / head
 * - PAGE COPY START…END → visible page body (never render notes below END)
 */
export function parseCityMd(relativePath) {
  const filePath = path.join(process.cwd(), relativePath);
  const raw = fs.readFileSync(filePath, "utf8");

  const startMarker = "<!-- PAGE COPY START -->";
  const endMarker = "<!-- PAGE COPY END -->";
  const start = raw.indexOf(startMarker);
  const end = raw.indexOf(endMarker);

  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Missing PAGE COPY markers in ${relativePath}`);
  }

  const metaBlock = raw.slice(0, start);
  const copy = raw.slice(start + startMarker.length, end).trim();

  // Split into Hero block + H2 sections
  const h2Splits = copy.split(/^##\s+/m);
  const heroBlock = h2Splits[0] || "";
  const sections = h2Splits.slice(1).map((sec) => {
    const nl = sec.indexOf("\n");
    return {
      heading: toHeadingTitleCase(
        (nl === -1 ? sec : sec.slice(0, nl)).trim()
      ),
      body: nl === -1 ? "" : sec.slice(nl + 1).trim(),
    };
  });

  const h1Match = heroBlock.match(/^#\s+(.+)$/m);
  const h1 = h1Match ? h1Match[1].trim() : "";

  const cityMatch = h1.match(/\bin\s+(.+)$/i);
  const city = cityMatch ? cityMatch[1].trim() : "";
  const titleBeforeCity = city
    ? h1.slice(0, h1.lastIndexOf(city)).trim()
    : h1;

  const afterH1 = h1Match
    ? heroBlock.slice(heroBlock.indexOf(h1Match[0]) + h1Match[0].length)
    : heroBlock;
  const subtitleMatch = afterH1.match(
    /\n(?!\s*#|\s*\[|\s*$)([^\n#][^\n]+)/
  );
  const subtitle = subtitleMatch ? subtitleMatch[1].trim() : "";

  const services = [];
  const serviceRegex =
    /###\s+(.+?)\n+Guide prices from\n+((?:- .+\n?)+)/g;
  let m;
  while ((m = serviceRegex.exec(heroBlock)) !== null) {
    const items = m[2]
      .trim()
      .split("\n")
      .map((line) => {
        const itemMatch = line.match(
          /^-\s+(.+?):\s+\*\*(.+?)\*\*(?:\s+<!--\s*engine-code:\s*(.+?)\s*-->)?/
        );
        if (!itemMatch) return null;
        return {
          name: itemMatch[1].trim(),
          price: itemMatch[2].trim(),
          code: itemMatch[3] ? itemMatch[3].trim() : null,
        };
      })
      .filter(Boolean);

    services.push({
      title: m[1].trim(),
      label: "Guide prices from",
      items,
    });
  }

  const models = parseHeroModels(heroBlock);
  const claimed = new Set();
  const brandFromSlug = slugBrandFromPath(relativePath);

  // Semantic H2 lookup — merge split/duplicate city-MD headings so content isn't dropped
  const pricesRaw = takeMergedSection(sections, claimed, (s) =>
    /prices/i.test(s.heading) &&
    !/complete quotation|how much|cost\?/i.test(s.heading)
  );

  let modelsRaw = takeMergedSection(
    sections,
    claimed,
    (s) =>
      /engines by model|replacement engines for|by model|engines for (?:your )?vehicle|model range/i.test(
        s.heading
      ) ||
      (/model/i.test(s.heading) &&
        !/correct|identif|compatib|architecture|finding the/i.test(s.heading))
  );
  // Aberdeen-style pages open with a vehicle-fit H2 instead of "by model"
  if (!modelsRaw && sections[0] && !claimed.has(0)) {
    claimed.add(0);
    modelsRaw = sections[0];
  }

  const modelsSection = parseModelsSection(modelsRaw, brandFromSlug);
  const pricesSection = parsePricesSection(pricesRaw);

  const conditionRaw = takeMergedSection(sections, claimed, (s) =>
    /used|reconditioned|difference|which should you choose|choosing between|remanufactured\?/i.test(
      s.heading
    ) &&
    !(
      /engine rebuilding|engine works/i.test(s.heading) &&
      !/used|reconditioned/i.test(s.heading)
    )
  );
  const conditionSection = parseConditionSection(conditionRaw);

  const rebuildRaw = takeMergedSection(sections, claimed, (s) =>
    /rebuild|engine works/i.test(s.heading) &&
    !/used|reconditioned|prices|cost|how much|difference|which should|choosing between|remanufactured\?/i.test(
      s.heading
    )
  );
  let rebuildSection = parseRebuildSection(rebuildRaw);

  // Some BMW pages nest rebuild H3s inside the condition H2 — promote them to S4
  if (
    !rebuildSection &&
    conditionSection &&
    (conditionSection.extraBlocks.length > 0 ||
      conditionSection.afterIntro.length > 0)
  ) {
    const brandGuess =
      (h1.match(/^(BMW|Jaguar|Land Rover|Mercedes-Benz|Range Rover)/i) ||
        [])[1] || "Engine";
    const rebuildHeading = `${brandGuess} Engine Rebuilding and Engine Works`;
    const { lead, accent } = splitRebuildHeading(rebuildHeading);
    rebuildSection = {
      heading: rebuildHeading,
      headingLead: lead,
      headingAccent: accent,
      intro: conditionSection.afterIntro,
      cards: conditionSection.extraBlocks.map((b, i) => ({
        ...b,
        icon: rebuildIconKey(b.title, i),
      })),
    };
    conditionSection.afterIntro = [];
    conditionSection.extraBlocks = [];
  }

  const costRaw = takeMergedSection(
    sections,
    claimed,
    (s) =>
      /how much|cost\?|complete quotation|quotation checklist|replacement (engine )?cost|complete repair cost|quotation/i.test(
        s.heading
      ) || /replacement engine prices/i.test(s.heading),
    { promoteHeadings: false }
  );
  const costSection = parseCostSection(costRaw, services);

  // Flat-merge architecture + identify twins so prose synthesises into S6 cards
  const compatibilityRaw = takeMergedSection(
    sections,
    claimed,
    (s) =>
      /compatib|identif|architecture|checking .{0,40}codes|correct .{0,40}engine/i.test(
        s.heading
      ) &&
      !/how much|cost|prices|rebuild|used|reconditioned|deliver|fitting|quote|faq|guide|request|find your|find the|model|vehicle|difference|which should|choosing between|remanufactured\?/i.test(
        s.heading
      ),
    { promoteHeadings: false }
  );
  const compatibilitySection = parseCompatibilitySection(compatibilityRaw);

  const deliveryRaw = takeMergedSection(sections, claimed, (s) =>
    /deliver|fitting|transport/i.test(s.heading) &&
    !/how much|cost|prices|rebuild|used|reconditioned|compatib|identif|quote|faq|guide|request|before your|before the|preparing|compare |find your|find the|fitment distinctions|difference|which should|choosing between/i.test(
      s.heading
    )
  );
  const deliverySection = parseDeliverySection(deliveryRaw, city);

  const beforeReplaceRaw = takeMergedSection(sections, claimed, (s) =>
    (/before .{0,60}(replaced|installed|removed)|checks before|preparing for the replacement|original failure/i.test(
      s.heading
    ) ||
      /^before the replacement/i.test(s.heading)) &&
    !/how much|cost|prices|rebuild|used|reconditioned|deliver|fitting|compatib|identif|quote|faq|guide|request|compare |find your|find the|further reading|buying/i.test(
      s.heading
    )
  );
  const beforeReplaceSection = parseBeforeReplaceSection(beforeReplaceRaw);

  const compareQuotesRaw = takeMergedSection(sections, claimed, (s) =>
    (/compare .{0,80}(through engine finders|supplier responses)|how engine finders helps|engine finders (helps|compare)|compare suppliers/i.test(
      s.heading
    ) ||
      /through engine finders\s*$/i.test(s.heading)) &&
    !/how much|cost|prices|rebuild|used|reconditioned|deliver|fitting|compatib|identif|faq|guide|request|before your|before the|buying|further reading|find your|find the/i.test(
      s.heading
    )
  );
  const compareQuotesSection = parseCompareQuotesSection(
    compareQuotesRaw,
    null
  );

  const guidesRaw = takeMergedSection(sections, claimed, (s) =>
    (/buying and engine guides|buying guides and further|further buying and engine|useful buying and engine|^further reading$|engine guides\s*$/i.test(
      s.heading
    ) ||
      /^buying guides\b/i.test(s.heading)) &&
    !/before you choose|compare .+through|supplier responses|how engine finders|request your|request .+quote|faq|how much|deliver|before your|before the|compatib|rebuild|used or|which should/i.test(
      s.heading
    )
  );
  const guidesSection = parseGuidesSection(guidesRaw, {
    brand: brandFromSlug,
    modelImages: (modelsSection?.cards || [])
      .map((c) => c.image)
      .filter(Boolean),
  });

  const requestQuoteRaw =
    takeMergedSection(
      sections,
      claimed,
      (s) =>
        /request .{0,80}quote/i.test(s.heading) &&
        !/compare |faq|guide|buying|further reading|before you/i.test(s.heading)
    ) ||
    takeMergedSection(sections, claimed, (s) =>
      /how the .{0,40}enquiry works/i.test(s.heading)
    );

  const requestIntroRaw = takeMergedSection(sections, claimed, (s) =>
    /start (?:your|the) .{0,40}enquir/i.test(s.heading)
  );
  const requestQuoteSection = parseRequestQuoteSection(
    requestQuoteRaw,
    requestIntroRaw,
    {
      city,
      brand: brandFromSlug,
      models,
    }
  );

  const faqRaw = takeMergedSection(sections, claimed, (s) =>
    /frequently asked questions|^faqs?$/i.test(s.heading) ||
    /^common questions$/i.test(s.heading)
  );
  const faqSection = parseFaqSection(faqRaw);

  const seoTitle = metaField(metaBlock, "SEO title") || h1;
  const metaDescription =
    metaField(metaBlock, "Meta description") || subtitle;
  const canonical =
    metaField(metaBlock, "Canonical URL") ||
    metaField(metaBlock, "Proposed URL");
  const proposedUrl = metaField(metaBlock, "Proposed URL");
  const pageId = metaField(metaBlock, "Page ID");
  const pageType = metaField(metaBlock, "Page type");
  const primaryKeyword = metaField(metaBlock, "Primary keyword");
  const schemaFile = metaField(metaBlock, "Schema file");
  const revision = metaField(metaBlock, "Revision");

  const slug = path.basename(relativePath, ".md");

  return {
    slug,
    brand: brandFromSlug,
    h1,
    titleBeforeCity,
    city,
    cityImage: cityHeaderImage(city),
    subtitle,
    services,
    models,
    modelsSection,
    pricesSection,
    conditionSection,
    rebuildSection,
    costSection,
    compatibilitySection,
    deliverySection,
    beforeReplaceSection,
    compareQuotesSection,
    guidesSection,
    requestQuoteSection,
    faqSection,
    meta: {
      seoTitle,
      metaDescription,
      canonical,
      proposedUrl,
      pageId,
      pageType,
      primaryKeyword,
      schemaFile,
      revision,
    },
    seoTitle,
    metaDescription,
    canonical,
  };
}

export function parseCityBySlug(slug) {
  if (!cityMdExists(slug)) {
    return null;
  }
  return parseCityMd(cityMdRelativePath(slug));
}

export { cityHeaderImage } from "./cityImage";

/** Next.js Metadata object from parsed MD editorial block */
export function cityPageMetadata(data) {
  const { seoTitle, metaDescription, canonical, primaryKeyword } = data.meta;

  return {
    title: seoTitle,
    description: metaDescription,
    keywords: primaryKeyword || undefined,
    alternates: canonical
      ? {
          canonical,
        }
      : undefined,
    openGraph: {
      title: seoTitle,
      description: metaDescription,
      url: canonical || undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: metaDescription,
    },
  };
}
