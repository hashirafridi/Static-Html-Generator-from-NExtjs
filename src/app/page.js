import Link from "next/link";
import { listCitySlugs } from "../lib/parseCityMd";

function brandFromSlug(slug) {
  if (slug.startsWith("land-rover-")) return "Land Rover";
  if (slug.startsWith("mercedes-benz-")) return "Mercedes-Benz";
  if (slug.startsWith("jaguar-")) return "Jaguar";
  if (slug.startsWith("bmw-")) return "BMW";
  return "Other";
}

export const metadata = {
  title: "Engine Finders — City pages",
  description: "Static generator index for 200 brand–city engine pages.",
};

export default function Home() {
  const slugs = listCitySlugs();
  const byBrand = {};

  for (const slug of slugs) {
    const brand = brandFromSlug(slug);
    if (!byBrand[brand]) byBrand[brand] = [];
    byBrand[brand].push(slug);
  }

  return (
    <main className="index-page">
      <header className="index-page__header">
        <h1>Engine Finders city pages</h1>
        <p>
          {slugs.length} pages from Markdown — open any slug to preview the
          hero.
        </p>
      </header>

      {Object.entries(byBrand).map(([brand, brandSlugs]) => (
        <section key={brand} className="index-page__brand">
          <h2>
            {brand}{" "}
            <span className="index-page__count">({brandSlugs.length})</span>
          </h2>
          <ul className="index-page__list">
            {brandSlugs.map((slug) => (
              <li key={slug}>
                <Link href={`/${slug}`}>{slug}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
