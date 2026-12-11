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
  truck: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7V10z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </svg>
  ),
  wrench: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  ),
  layers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
  pallet: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10h18v8H3zM3 10l2-5h14l2 5M7 18v3M12 18v3M17 18v3" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l8 3v6c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  ),
  car: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 14l1.5-4.5A2 2 0 016.4 8h11.2a2 2 0 011.9 1.5L21 14" />
      <path d="M5 14h14v4H5z" />
      <circle cx="7.5" cy="18" r="1.5" />
      <circle cx="16.5" cy="18" r="1.5" />
    </svg>
  ),
  gear: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

function formatCtaLabel(label) {
  if (!label) return "";
  return label.replace(/\b\w/g, (c) => c.toUpperCase());
}

function DeliveryCard({ card }) {
  if (!card || !card.items?.length) return null;

  return (
    <article className="delivery-card">
      <header className="delivery-card__head">
        <span className="delivery-card__head-icon" aria-hidden="true">
          {ICONS[card.icon] || ICONS.truck}
        </span>
        <h3 className="delivery-card__title">{card.title}</h3>
      </header>
      <ul className="delivery-card__list">
        {card.items.map((item, i) => (
          <li key={i} className="delivery-card__item">
            <span className="delivery-card__icon" aria-hidden="true">
              {ICONS[item.icon] || ICONS.pin}
            </span>
            <span className="delivery-card__text">
              <RichText text={item.text} />
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function CityDeliveryFitting({
  section,
  cityImage,
  city: cityProp,
  brand,
}) {
  if (!section) return null;

  const {
    headingLead,
    headingAccent,
    intro,
    deliveryCard,
    fitCard,
    tip,
    city,
    cta,
  } = section;
  const headerImage = cityImage || "/timing-setup.webp";

  const hasCards =
    Boolean(deliveryCard?.items?.length) || Boolean(fitCard?.items?.length);

  const tipParts = tip?.includes(":")
    ? {
        label: tip.slice(0, tip.indexOf(":")).trim(),
        rest: tip.slice(tip.indexOf(":") + 1).trim(),
      }
    : { label: city || "", rest: tip || "" };

  return (
    <section className="city-s7" aria-labelledby="city-s7-heading">
      <div className="city-s7__hero">
        <div className="city-s7__hero-media" aria-hidden="true">
          <span className="city-s7__hero-edge" />
          <div className="city-s7__photo">
            <Image
              src={headerImage}
              alt=""
              fill
              sizes="(max-width: 900px) 60vw, 860px"
              quality={100}
              className="city-s7__photo-img"
              priority={false}
            />
          </div>
        </div>

        <div className="city-s7__hero-copy">
          <header className="city-s7__brand">
            <span className="city-s7__logo-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
              </svg>
            </span>
            <span className="city-s7__logo">ENGINE FINDERS</span>
          </header>

          <div className="city-s7__intro">
            <h2 id="city-s7-heading" className="city-s7__title">
              <span className="city-s7__title-lead">{headingLead}</span>
              {headingAccent ? (
                <>
                  {" "}
                  <span className="city-s7__title-accent">{headingAccent}</span>
                </>
              ) : null}
            </h2>
            <span className="city-s7__bar" aria-hidden="true" />
            {intro.map((p, i) => (
              <p key={i} className="city-s7__lede">
                <RichText text={p} />
              </p>
            ))}
          </div>
        </div>
      </div>

      <div className="city-s7__inner">
        {hasCards && (
          <div className="city-s7__cards">
            <DeliveryCard card={deliveryCard} />
            <DeliveryCard card={fitCard} />
          </div>
        )}

        <footer className="city-s7__footer">
          <div className="city-s7__tip">
            <span className="city-s7__tip-icon" aria-hidden="true">
              {ICONS.pin}
            </span>
            <p>
              {tipParts.label ? <strong>{tipParts.label}:</strong> : null}{" "}
              {tipParts.rest}
            </p>
          </div>

          <OpenQuoteButton className="city-s7__cta" brand={brand}>
            {formatCtaLabel(
              cta?.label ||
                `Replacement Engine Options in ${cityProp || city || "Your Area"}`
            )}{" "}
            <span aria-hidden="true">›</span>
          </OpenQuoteButton>
        </footer>
      </div>
    </section>
  );
}
