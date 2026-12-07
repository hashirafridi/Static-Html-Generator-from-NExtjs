import fs from "fs";
import path from "path";
import {
  brandFallbackModelImage,
  listModelImageFiles,
  resolveGuideCardImage,
  resolveModelImage,
} from "../src/lib/modelImage.js";

function brandFromFile(name) {
  if (name.startsWith("land-rover")) return "Land Rover";
  if (name.startsWith("mercedes")) return "Mercedes-Benz";
  if (name.startsWith("jaguar")) return "Jaguar";
  return "BMW";
}

const mdDir = path.join(process.cwd(), "New folder");
const used = new Set();
const titles = new Set();

for (const file of fs.readdirSync(mdDir).filter((f) => f.endsWith(".md"))) {
  const brand = brandFromFile(file);
  used.add(brandFallbackModelImage(brand));

  const raw = fs.readFileSync(path.join(mdDir, file), "utf8");
  const start = raw.indexOf("<!-- PAGE COPY START -->");
  const end = raw.indexOf("<!-- PAGE COPY END -->");
  if (start < 0 || end < 0) continue;

  const copy = raw
    .slice(start + "<!-- PAGE COPY START -->".length, end)
    .trim();
  const h2Splits = copy.split(/^##\s+/m);
  const sections = h2Splits.slice(1).map((sec) => {
    const nl = sec.indexOf("\n");
    return {
      heading: (nl === -1 ? sec : sec.slice(0, nl)).trim(),
      body: nl === -1 ? "" : sec.slice(nl + 1),
    };
  });

  const prices = sections.find((s) => /prices/i.test(s.heading));
  const models =
    sections.find(
      (s) =>
        s !== prices && /model|vehicle|finding the correct/i.test(s.heading)
    ) || sections[0];
  if (!models) continue;

  const parts = models.body.split(/^###\s+/m);
  const modelImages = [];
  for (const rawCard of parts.slice(1)) {
    const nl = rawCard.indexOf("\n");
    const title = (nl === -1 ? rawCard : rawCard.slice(0, nl)).trim();
    titles.add(`${brand}|${title}`);
    const img = resolveModelImage(brand, title);
    used.add(img);
    modelImages.push(img);
  }

  for (let i = 0; i < 6; i++) {
    used.add(resolveGuideCardImage(brand, i, modelImages));
  }
}

const all = listModelImageFiles();
const unused = all.filter((src) => !used.has(src));

let deleted = 0;
for (const src of unused) {
  const fp = path.join(process.cwd(), "public", src.replace(/^\//, ""));
  if (fs.existsSync(fp)) {
    fs.unlinkSync(fp);
    deleted += 1;
  }
}

for (const f of ["bmw-2-series-f44-g42-u06.webp", "engine-3.webp"]) {
  const fp = path.join(process.cwd(), "public", f);
  if (fs.existsSync(fp)) {
    fs.unlinkSync(fp);
    console.log("deleted root", f);
  }
}

const remaining = fs
  .readdirSync(path.join(process.cwd(), "public", "models-images"))
  .filter((f) => /\.webp$/i.test(f));

console.log("unique model titles", titles.size);
console.log("kept", used.size);
console.log("deleted model images", deleted);
console.log("remaining files", remaining.length);
[...used].sort().forEach((u) => console.log(" ", u));
