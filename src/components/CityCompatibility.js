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
  clipboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  ),
  gear: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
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
  calendar: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </svg>
  ),
  engine: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 10h2l1-2h4l1 2h2v4h-2l-1 2H10l-1-2H7v-4z" />
      <path d="M17 12h3M4 12h3M12 7V4" />
    </svg>
  ),
  sync: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h12M16 7l-3-3M16 7l-3 3M20 17H8M8 17l3-3M8 17l3 3" />
    </svg>
  ),
  wrench: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  target: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  ),
  chip: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M9 3v4M12 3v4M15 3v4M9 17v4M12 17v4M15 17v4M3 9h4M3 12h4M3 15h4M17 9h4M17 12h4M17 15h4" />
    </svg>
  ),
  layers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
  laptop: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="11" rx="1.5" />
      <path d="M2 18h20" />
    </svg>
  ),
  vin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M7 10h4M7 14h2M13 10h4M13 14h4" />
    </svg>
  ),
};

function formatCtaLabel(label) {
  if (!label) return "";
  return label.replace(/\b\w/g, (c) => c.toUpperCase());
}

function CompatCard({ card }) {
  if (!card || !card.items?.length) return null;

  return (
    <article className="compat-card">
      <div className="compat-card__heading">
        <span className="compat-card__title-icon" aria-hidden="true">
          {ICONS[card.icon] || ICONS.clipboard}
        </span>
        <h3 className="compat-card__title">{card.title}</h3>
      </div>
      <ul className="compat-card__list">
        {card.items.map((item, i) => (
          <li key={i} className="compat-card__item">
            <span className="compat-card__icon" aria-hidden="true">
              {ICONS[item.icon] || ICONS.engine}
            </span>
            <span className="compat-card__text">
              <RichText text={item.text} />
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function CityCompatibility({ section, brand }) {
  if (!section) return null;

  const {
    headingLead,
    headingAccent,
    intro,
    provideCard,
    matchCard,
    vinNote,
    cta,
  } = section;

  const hasCards =
    Boolean(provideCard?.items?.length) || Boolean(matchCard?.items?.length);

  return (
    <section className="city-s6" aria-labelledby="city-s6-heading">
      <div className="city-s6__inner">
        <header className="city-s6__brand">
          <span className="city-s6__logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="city-s6__logo">ENGINE FINDERS</span>
        </header>

        <div className="city-s6__intro-row">
          <div className="city-s6__intro-top">
            <div className="city-s6__intro-copy">
              <h2 id="city-s6-heading" className="city-s6__title">
                <span className="city-s6__title-lead">{headingLead}</span>
                {headingAccent ? (
                  <>
                    {" "}
                    <span className="city-s6__title-accent">{headingAccent}</span>
                  </>
                ) : null}
              </h2>
              <span className="city-s6__bar" aria-hidden="true" />
            </div>
            <div className="city-s6__engine">
              <Image
                src="/engine-images/bmw-s55b30a-petrol-engine.webp"
                alt=""
                width={520}
                height={360}
                sizes="(max-width: 900px) 92px, 265px"
                quality={90}
                className="city-s6__engine-img"
              />
            </div>
          </div>
          <div className="city-s6__lede-wrap">
            {intro.map((p, i) => (
              <p key={i} className="city-s6__lede">
                <RichText text={p} />
              </p>
            ))}
          </div>
        </div>

        {hasCards && (
          <div className="city-s6__cards">
            <CompatCard card={provideCard} />
            <CompatCard card={matchCard} />
          </div>
        )}

        <footer className="city-s6__footer">
          <div className="city-s6__footer-note">
            {vinNote.length > 0 ? (
              <>
                <span className="city-s6__vin-badge" aria-hidden="true">
                  {ICONS.vin}
                  <span>VIN</span>
                </span>
                <span className="city-s6__footer-divider" aria-hidden="true" />
                <div className="city-s6__footer-copy">
                  {vinNote.map((p, i) => (
                    <p key={i}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <OpenQuoteButton className="city-s6__cta" brand={brand}>
            {formatCtaLabel(cta?.label) || "Request Engine Quotes"}{" "}
            <span aria-hidden="true">›</span>
          </OpenQuoteButton>
        </footer>
      </div>
    </section>
  );
}
