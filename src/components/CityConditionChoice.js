import Image from "next/image";
import { parseInlineMarkdown } from "../lib/parseCityMd";
import IntroSeeMore from "./IntroSeeMore";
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
  used: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
  reconditioned: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  rebuilt: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  remanufactured: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
};

function rowIcon(label) {
  const t = (label || "").toLowerCase();
  if (t.includes("reconditioned")) return ICONS.reconditioned;
  if (t.includes("rebuilt")) return ICONS.rebuilt;
  if (t.includes("remanufactured")) return ICONS.remanufactured;
  return ICONS.used;
}

function defaultCta(icon) {
  if (icon === "reconditioned") {
    return { label: "Ask about reconditioning", href: "#engine-quote" };
  }
  if (icon === "rebuilt") {
    return { label: "Compare rebuild scope", href: "#engine-quote" };
  }
  return { label: "Learn about used engines", href: "https://enginefinders.co.uk/used-engines" };
}

export default function CityConditionChoice({ section, brand }) {
  if (!section) return null;

  const {
    headingLead,
    headingAccent,
    intro,
    cards,
    table,
    afterIntro,
    extraBlocks,
  } = section;

  return (
    <section className="city-s3" aria-labelledby="city-s3-heading">
      <div className="city-s3__inner">
        <header className="city-s3__brand">
          <span className="city-s3__logo">ENGINE FINDERS</span>
          <span className="city-s3__divider" aria-hidden="true" />
          <span className="city-s3__tag">Best engine quotes guaranteed</span>
        </header>

        <div className="city-s3__intro-row">
          <div className="city-s3__intro-copy">
            <h2 id="city-s3-heading" className="city-s3__title">
              <span className="city-s3__title-lead">{headingLead}</span>
              {headingAccent ? (
                <>
                  {" "}
                  <span className="city-s3__title-accent">{headingAccent}</span>
                </>
              ) : null}
            </h2>
            <span className="city-s3__bar" aria-hidden="true" />
          </div>

          <div className="city-s3__engine">
            <Image
              src="/engine-images/bmw-b48b20a-petrol-engine.webp"
              alt=""
              width={640}
              height={440}
              sizes="(max-width: 760px) 36vw, 280px"
              className="city-s3__engine-img"
            />
          </div>

          {intro.length > 0 ? (
            <IntroSeeMore
              paragraphs={intro}
              lines={3}
              className="city-s3__intro-full"
            />
          ) : null}
        </div>

        {cards.length > 0 && (
          <div className="city-s3__cards">
            {cards.map((card) => {
              const cta = card.link || defaultCta(card.icon);
              return (
                <article key={card.title} className="condition-card">
                  <div className="condition-card__heading">
                    <span className="condition-card__icon" aria-hidden="true">
                      {ICONS[card.icon] || ICONS.used}
                    </span>
                    <h3 className="condition-card__title">{card.title}</h3>
                  </div>
                  <div className="condition-card__body">
                    {card.paragraphs.map((p, i) => (
                      <p key={i}>
                        <RichText text={p} />
                      </p>
                    ))}
                  </div>
                  {cta && (
                    <OpenQuoteButton
                      as="span"
                      className="condition-card__link"
                      brand={brand}
                    >
                      {cta.label} <span aria-hidden="true">›</span>
                    </OpenQuoteButton>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {table.rows.length > 0 && (
          <div className="condition-table-wrap">
            <table className="condition-table">
              <thead>
                <tr>
                  {table.headers.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((cells, idx) => (
                  <tr key={`${cells[0]}-${idx}`}>
                    {cells.map((cell, ci) => (
                      <td key={ci}>
                        {ci === 0 ? (
                          <span className="condition-table__option">
                            <span className="condition-table__icon" aria-hidden="true">
                              {rowIcon(cell)}
                            </span>
                            <strong>{cell}</strong>
                          </span>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {afterIntro.length > 0 && (
          <div className="city-s3__notes">
            {afterIntro.map((p, i) => (
              <p key={i}>
                <RichText text={p} />
              </p>
            ))}
          </div>
        )}

        {extraBlocks.length > 0 && (
          <div className="city-s3__extras">
            {extraBlocks.map((block) => (
              <article key={block.title} className="city-s3__extra">
                <h3>{block.title}</h3>
                {block.paragraphs.map((p, i) => (
                  <p key={i}>
                    <RichText text={p} />
                  </p>
                ))}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
