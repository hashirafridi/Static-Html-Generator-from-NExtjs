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

export default function CityGuides({ section, cityImage, brand }) {
  if (!section) return null;

  const {
    headingLead,
    headingAccent,
    intro,
    cards = [],
    note,
  } = section;
  const headerImage = cityImage || "/SLS-AMG.webp";

  if (!cards.length && !intro) return null;

  return (
    <section className="city-s10" aria-labelledby="city-s10-heading">
      <div className="city-s10__inner">
        <div className="city-s10__hero">
          <div className="city-s10__copy">
            <div className="city-s10__title-row">
              <header className="city-s10__brand">
                <span className="city-s10__logo-mark" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="city-s10__logo">ENGINE FINDERS</span>
              </header>
              <span className="city-s10__divider" aria-hidden="true" />
              <h2 id="city-s10-heading" className="city-s10__title">
                {headingLead ? (
                  <span className="city-s10__title-lead">{headingLead}</span>
                ) : null}
                {headingAccent ? (
                  <>
                    {headingLead ? " " : null}
                    <span className="city-s10__title-accent">{headingAccent}</span>
                  </>
                ) : null}
              </h2>
            </div>
            <span className="city-s10__bar" aria-hidden="true" />
            {intro ? (
              <p className="city-s10__lede">
                <RichText text={intro} />
              </p>
            ) : null}
          </div>

          <div className="city-s10__photo" aria-hidden="true">
            <Image
              src={headerImage}
              alt=""
              fill
              sizes="(max-width: 900px) 45vw, 420px"
              quality={90}
              className="city-s10__photo-img"
            />
          </div>
        </div>

        {cards.length > 0 && (
          <div
            className={`city-s10__cards city-s10__cards--${Math.min(cards.length, 3)}`}
          >
            {cards.map((card, index) => {
              // Middle card: use a differently coloured BMW so it doesn’t match neighbours
              const imageSrc =
                index === 1 && /bmw/i.test(String(brand || ""))
                  ? "/models-images/bmw-m4.webp"
                  : card.image;

              return (
              <OpenQuoteButton
                key={card.href || card.title}
                as="article"
                className="guide-card"
                brand={brand}
                image={imageSrc}
                vehicleLabel={brand}
              >
                <span className="guide-card__stripe" aria-hidden="true" />
                <div className="guide-card__media">
                  <Image
                    src={imageSrc}
                    alt=""
                    fill
                    sizes="(max-width: 900px) 50vw, 320px"
                    quality={85}
                    className="guide-card__img"
                  />
                </div>
                <div className="guide-card__body">
                  <h3 className="guide-card__title">{card.title}</h3>
                  {card.blurb ? (
                    <p className="guide-card__blurb">{card.blurb}</p>
                  ) : null}
                </div>
              </OpenQuoteButton>
              );
            })}
          </div>
        )}

        {note ? (
          <aside className="city-s10__note" aria-label="Guide disclaimer">
            <span className="city-s10__note-icon" aria-hidden="true">
              i
            </span>
            <span className="city-s10__note-divider" aria-hidden="true" />
            <p className="city-s10__note-text">
              <RichText text={note} />
            </p>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
