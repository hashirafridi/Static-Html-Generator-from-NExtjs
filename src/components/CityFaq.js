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

export default function CityFaq({ section }) {
  if (!section?.items?.length) return null;

  const { heading, headingLead, headingAccent, items } = section;

  return (
    <section className="city-s12" aria-labelledby="city-s12-heading">
      <div className="city-s12__inner">
        <header className="city-s12__header">
          <span className="city-s12__brand" aria-hidden="true">
            <span className="city-s12__logo-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
              </svg>
            </span>
            <span className="city-s12__logo">ENGINE FINDERS</span>
          </span>
          <h2 id="city-s12-heading" className="city-s12__title">
            <span className="city-s12__title-lead">
              {headingLead || heading}
            </span>
            {headingAccent ? (
              <span className="city-s12__title-accent">{headingAccent}</span>
            ) : null}
          </h2>
          <span className="city-s12__bar" aria-hidden="true" />
        </header>

        <div className="city-s12__list">
          {items.map((item, i) => (
            <details
              key={`${item.question}-${i}`}
              className="faq-item"
              open={i === 0}
            >
              <summary className="faq-item__summary">
                <span className="faq-item__question">{item.question}</span>
                <span className="faq-item__icon" aria-hidden="true" />
              </summary>
              <div className="faq-item__answer">
                {item.answer.split(/\n\n+/).map((para, pi) => (
                  <p key={pi}>
                    <RichText text={para} />
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
