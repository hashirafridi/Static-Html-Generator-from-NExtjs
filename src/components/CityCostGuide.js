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
  engine: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  parts: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
  vat: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M9 10h4.5a2 2 0 010 4H9" />
    </svg>
  ),
  delivery: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7V10z" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </svg>
  ),
  install: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  exchange: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h12M16 7l-3-3M16 7l-3 3M20 17H8M8 17l3-3M8 17l3 3" />
    </svg>
  ),
  clipboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  ),
};

export default function CityCostGuide({ section, brand }) {
  if (!section) return null;

  const {
    headingLead,
    headingAccent,
    intro,
    footerNote,
    headers,
    rows,
    infoLead,
    infoParagraphs,
    cta,
  } = section;

  const colA = headers[0] || "Cost item";
  const colB = headers[1] || "What to establish";
  const hasInfo =
    Boolean(infoLead) || (infoParagraphs && infoParagraphs.length > 0);

  return (
    <section className="city-s5" aria-labelledby="city-s5-heading">
      <div className="city-s5__inner">
        <header className="city-s5__brand">
          <span className="city-s5__logo-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="city-s5__logo">ENGINE FINDERS</span>
        </header>

        <div className="city-s5__intro-row">
          <div className="city-s5__intro-top">
            <div className="city-s5__intro-copy">
              <h2 id="city-s5-heading" className="city-s5__title">
                <span className="city-s5__title-lead">{headingLead}</span>
                {headingAccent ? (
                  <>
                    {" "}
                    <span className="city-s5__title-accent">{headingAccent}</span>
                  </>
                ) : null}
              </h2>
              <span className="city-s5__bar" aria-hidden="true" />
            </div>
            <div className="city-s5__engine">
              <Image
                src="/engine-images/bmw-s58b3b-twin-turbo-m-engine.webp"
                alt=""
                width={520}
                height={360}
                sizes="(max-width: 900px) 92px, 265px"
                quality={90}
                className="city-s5__engine-img"
              />
            </div>
          </div>
          <div className="city-s5__lede-wrap">
            {intro.map((p, i) => (
              <p key={i} className="city-s5__lede">
                <RichText text={p} />
              </p>
            ))}
          </div>
        </div>

        <div className={`city-s5__grid${hasInfo ? "" : " city-s5__grid--solo"}`}>
          {rows.length > 0 && (
            <div className="cost-table-wrap">
              <table className="cost-table">
                <thead>
                  <tr>
                    <th>{colA}</th>
                    <th>{colB}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.item}>
                      <td>
                        <span className="cost-table__item">
                          <span className="cost-table__icon" aria-hidden="true">
                            {ICONS[row.icon] || ICONS.engine}
                          </span>
                          <strong>{row.item}</strong>
                        </span>
                      </td>
                      <td>{row.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {hasInfo && (
            <aside className="cost-info">
              <div className="cost-info__heading">
                <span className="cost-info__badge" aria-hidden="true">
                  i
                </span>
                {infoLead ? (
                  <p className="cost-info__lead">
                    <RichText text={infoLead} />
                  </p>
                ) : infoParagraphs[0] ? (
                  <p className="cost-info__lead">
                    <RichText text={infoParagraphs[0]} />
                  </p>
                ) : null}
              </div>
              <div className="cost-info__body">
                {(infoLead ? infoParagraphs : infoParagraphs.slice(1)).map(
                  (p, i) => (
                    <p key={i} className="cost-info__text">
                      <RichText text={p} />
                    </p>
                  )
                )}
              </div>
            </aside>
          )}
        </div>

        <footer className="city-s5__footer">
          <div className="city-s5__footer-note">
            {footerNote.length > 0 && (
              <>
                <span className="city-s5__footer-icon" aria-hidden="true">
                  {ICONS.clipboard}
                </span>
                <div>
                  {footerNote.map((p, i) => (
                    <p key={i}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              </>
            )}
          </div>

          <OpenQuoteButton className="city-s5__cta" brand={brand}>
            {cta?.label || "Request Replacement Engine Quotes"}{" "}
            <span aria-hidden="true">›</span>
          </OpenQuoteButton>
        </footer>
      </div>
    </section>
  );
}
