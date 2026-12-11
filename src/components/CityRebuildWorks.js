import Image from "next/image";
import { parseInlineMarkdown } from "../lib/parseCityMd";
import IntroSeeMore from "./IntroSeeMore";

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
  rebuild: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  works: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  compare: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
};

export default function CityRebuildWorks({ section }) {
  if (!section) return null;

  const { headingLead, headingAccent, intro, cards } = section;

  return (
    <section className="city-s4" aria-labelledby="city-s4-heading">
      <div className="city-s4__inner">
        <header className="city-s4__brand">
          <span className="city-s4__logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="city-s4__logo">ENGINE FINDERS</span>
        </header>

        <div className="city-s4__intro-row">
          <div className="city-s4__intro-top">
            <div className="city-s4__intro-copy">
              <h2 id="city-s4-heading" className="city-s4__title">
                <span className="city-s4__title-lead">{headingLead}</span>
                {headingAccent ? (
                  <>
                    {" "}
                    <span className="city-s4__title-accent">{headingAccent}</span>
                  </>
                ) : null}
              </h2>
              <span className="city-s4__bar" aria-hidden="true" />
            </div>

            <div className="city-s4__engine">
              <Image
                src="/engine-images/bmw-n55b30-petrol-engine.webp"
                alt=""
                width={520}
                height={360}
                sizes="(max-width: 900px) 104px, 340px"
                quality={90}
                className="city-s4__engine-img"
              />
            </div>
          </div>
          <div className="city-s4__lede-wrap">
            {intro.map((p, i) => (
              <p key={i} className="city-s4__lede">
                <RichText text={p} />
              </p>
            ))}
          </div>
        </div>

        {cards.length > 0 && (
          <div className="city-s4__cards">
            {cards.map((card) => (
              <article key={card.title} className="rebuild-card">
                <div className="rebuild-card__heading">
                  <span className="rebuild-card__icon" aria-hidden="true">
                    {ICONS[card.icon] || ICONS.rebuild}
                  </span>
                  <h3 className="rebuild-card__title">{card.title}</h3>
                </div>
                <span className="rebuild-card__bar" aria-hidden="true" />
                <div className="rebuild-card__body">
                  <IntroSeeMore
                    paragraphs={card.paragraphs}
                    lines={6}
                    tone="card"
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
