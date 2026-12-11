import Image from "next/image";
import { parseInlineMarkdown } from "../lib/parseCityMd";
import OpenQuoteButton from "./OpenQuoteButton";

function RichText({ text }) {
  const segments = parseInlineMarkdown(text);
  return segments.map((seg, i) => {
    if (seg.type === "link") {
      // TEMP: redirects disabled — popup form later
      // return (
      //   <a key={i} href={seg.href} className="ef-inline-link">
      //     {seg.label}
      //   </a>
      // );
      return (
        <span key={i} className="ef-inline-link">
          {seg.label}
        </span>
      );
    }
    if (seg.type === "strong") {
      return <strong key={i}>{seg.value}</strong>;
    }
    return <span key={i}>{seg.value}</span>;
  });
}

const ICONS = {
  chat: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 01-1.2 4.3A8.5 8.5 0 013.6 18L3 21l3.2-.7A8.5 8.5 0 1121 11.5z" />
      <path d="M8.5 11h.01M12 11h.01M15.5 11h.01" />
    </svg>
  ),
  layers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
  scale: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v18M7 7h10" />
      <path d="M7 7l-3 6a3 3 0 006 0L7 7zM17 7l-3 6a3 3 0 006 0l-3-6z" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
};

export default function CityCompareQuotes({
  section,
  cityImage,
  city,
  brand,
}) {
  if (!section) return null;

  // Aberdeen only: composite test.webp. All other cities: city header photo, no car overlay.
  const isAberdeen = /aberdeen/i.test(String(city || cityImage || ""));
  const headerImage = isAberdeen
    ? "/test.webp"
    : cityImage || "/SLS-AMG.webp";
  const photoImgClass = isAberdeen
    ? "city-s9__photo-img city-s9__photo-img--aberdeen"
    : "city-s9__photo-img";

  const {
    headingLead,
    headingAccent,
    intro = [],
    steps = [],
    cta,
  } = section;

  const safeSteps =
    steps.length > 0
      ? steps
      : [
          { label: "Contact relevant suppliers", icon: "chat" },
          { label: "Share your vehicle details", icon: "layers" },
          { label: "Compare prices and terms", icon: "scale" },
          { label: "Confirm supply, fitting and warranty", icon: "shield" },
        ];

  // TEMP: redirects disabled — popup form later
  // const ctaHref = cta?.href || "https://enginefinders.co.uk/about-us";
  const ctaLabel = cta?.label || "About Engine Finders";

  return (
    <section className="city-s9" aria-labelledby="city-s9-heading">
      <div className="city-s9__panel">
        <div className="city-s9__top">
          <div className="city-s9__copy">
            <header className="city-s9__brand">
              <span className="city-s9__logo-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
                </svg>
              </span>
              <span className="city-s9__logo">ENGINE FINDERS</span>
            </header>
            <h2 id="city-s9-heading" className="city-s9__title">
              <span className="city-s9__title-lead">{headingLead}</span>
              {headingAccent ? (
                <>
                  {" "}
                  <span className="city-s9__title-accent">{headingAccent}</span>
                </>
              ) : null}
            </h2>
            <span className="city-s9__bar" aria-hidden="true" />
            {intro.map((p, i) => (
              <p key={i} className="city-s9__lede">
                <RichText text={p} />
              </p>
            ))}
          </div>

          <div className="city-s9__photo" aria-hidden="true">
            <Image
              src={headerImage}
              alt=""
              fill
              sizes="(max-width: 900px) 100vw, 1200px"
              quality={100}
              unoptimized={isAberdeen}
              className={photoImgClass}
            />
          </div>
        </div>

        <div className="city-s9__bottom">
          <ul className="city-s9__steps">
            {safeSteps.map((step) => (
              <li key={step.label} className="city-s9__step">
                <span className="city-s9__step-icon" aria-hidden="true">
                  {ICONS[step.icon] || ICONS.chat}
                </span>
                <span className="city-s9__step-label">{step.label}</span>
              </li>
            ))}
          </ul>
          <OpenQuoteButton className="city-s9__cta" brand={brand}>
            {ctaLabel} <span aria-hidden="true">›</span>
          </OpenQuoteButton>
        </div>
      </div>
    </section>
  );
}
