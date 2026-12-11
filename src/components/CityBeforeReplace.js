import Image from "next/image";
import { parseInlineMarkdown } from "../lib/parseCityMd";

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
  diagnose: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3v6a6 6 0 0012 0V3" />
      <path d="M9 21h6M12 15v6" />
      <path d="M9 9h6" />
    </svg>
  ),
  systems: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  clipboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  ),
  records: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
};

export default function CityBeforeReplace({ section }) {
  if (!section) return null;

  const { headingLead, headingAccent, intro, cards } = section;

  return (
    <section className="city-s8" aria-labelledby="city-s8-heading">
      <div className="city-s8__hero">
        <div className="city-s8__inner city-s8__hero-grid">
          <div className="city-s8__hero-top">
            <div className="city-s8__hero-copy">
              <header className="city-s8__brand">
                <span className="city-s8__logo-mark" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="city-s8__logo">ENGINE FINDERS</span>
              </header>

              <h2 id="city-s8-heading" className="city-s8__title">
                <span className="city-s8__title-lead">{headingLead}</span>
                {headingAccent ? (
                  <>
                    {" "}
                    <span className="city-s8__title-accent">{headingAccent}</span>
                  </>
                ) : null}
              </h2>
              <span className="city-s8__bar" aria-hidden="true" />
            </div>

            <div className="city-s8__photo" aria-hidden="true">
              <Image
                src="/engine-images/bmw-n20d20-petrol-engine.webp"
                alt=""
                fill
                sizes="(max-width: 900px) 40vw, 360px"
                quality={90}
                className="city-s8__photo-img"
              />
            </div>
          </div>

          <div className="city-s8__lede-wrap">
            {intro.map((p, i) => (
              <p key={i} className="city-s8__lede">
                <RichText text={p} />
              </p>
            ))}
          </div>
        </div>
      </div>

      {cards.length > 0 && (
        <div className="city-s8__inner">
          <div
            className={`city-s8__cards city-s8__cards--${Math.min(cards.length, 4)}`}
          >
            {cards.map((card, i) => (
              <article key={`${card.title}-${i}`} className="before-card">
                <div className="before-card__heading">
                  <span className="before-card__icon" aria-hidden="true">
                    {ICONS[card.icon] || ICONS.diagnose}
                  </span>
                  <h3 className="before-card__title">{card.title}</h3>
                </div>
                <p className="before-card__text">
                  <RichText text={card.text} />
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
