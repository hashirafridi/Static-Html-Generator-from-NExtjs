import Image from "next/image";
import { parseInlineMarkdown } from "../lib/parseCityMd";

function RichText({ text }) {
  const segments = parseInlineMarkdown(text);
  return segments.map((seg, i) => {
    if (seg.type === "link") {
      return (
        <a key={i} href={seg.href} className="ef-inline-link">
          {seg.label}
        </a>
      );
    }
    if (seg.type === "strong") {
      return <strong key={i}>{seg.value}</strong>;
    }
    return <span key={i}>{seg.value}</span>;
  });
}

function MobilePriceCard({ row, index }) {
  return (
    <article
      className={`price-mcard ${index % 2 === 1 ? "price-mcard--alt" : ""}`}
    >
      <div className="price-mcard__top">
        <span className="price-mcard__code">{row.code}</span>
        <span className="price-mcard__type">{row.engineType}</span>
      </div>
      <div className="price-mcard__grid">
        <div className="price-mcard__cell">
          <span className="price-mcard__lbl">Used from</span>
          <strong className="price-mcard__val">{row.used}</strong>
        </div>
        <div className="price-mcard__cell">
          <span className="price-mcard__lbl">Recon from</span>
          <strong className="price-mcard__val">{row.reconditioned}</strong>
        </div>
        <div className="price-mcard__cell">
          <span className="price-mcard__lbl">Rebuilt &amp; fit</span>
          <strong className="price-mcard__val">{row.rebuilt}</strong>
        </div>
      </div>
    </article>
  );
}

export default function CityModelsAndPrices({ modelsSection, pricesSection }) {
  const mobileInitial = pricesSection ? pricesSection.rows.slice(0, 4) : [];
  const mobileRest = pricesSection ? pricesSection.rows.slice(4) : [];

  return (
    <div className="city-s2">
      {modelsSection && (
        <section className="city-models" aria-labelledby="city-models-heading">
          <div className="city-models__inner">
            <header className="city-models__header">
              <h2 id="city-models-heading" className="city-models__title">
                <span className="city-models__title-lead">
                  {modelsSection.headingLead || modelsSection.heading}
                </span>
                {modelsSection.headingAccent ? (
                  <span className="city-models__title-accent">
                    {modelsSection.headingAccent}
                  </span>
                ) : null}
              </h2>
              <span className="city-s2__bar" aria-hidden="true" />
              {modelsSection.intro.length > 0 && (
                <div className="city-models__intro">
                  {modelsSection.intro.map((p, idx) => (
                    <p key={idx}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              )}
            </header>

            <div className="city-models__grid">
              {modelsSection.cards.map((card) => {
                const displayTitle = String(card.title || "")
                  .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
                  .trim();
                const href = card.href || null;

                return (
                  <article key={card.title} className="model-card">
                    {href ? (
                      <a
                        href={href}
                        className="model-card__link"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <div className="model-card__media">
                          <Image
                            src={card.image || "/models-images/bmw-3-series.webp"}
                            alt={displayTitle}
                            width={320}
                            height={170}
                            sizes="(max-width: 640px) 46vw, (max-width: 980px) 45vw, 22vw"
                            className="model-card__img"
                          />
                        </div>
                        <div className="model-card__footer">
                          <h3 className="model-card__title">{displayTitle}</h3>
                        </div>
                      </a>
                    ) : (
                      <>
                        <div className="model-card__media">
                          <Image
                            src={card.image || "/models-images/bmw-3-series.webp"}
                            alt={displayTitle}
                            width={320}
                            height={170}
                            sizes="(max-width: 640px) 46vw, (max-width: 980px) 45vw, 22vw"
                            className="model-card__img"
                          />
                        </div>
                        <div className="model-card__footer">
                          <h3 className="model-card__title">{displayTitle}</h3>
                        </div>
                      </>
                    )}

                    {card.paragraphs.length > 0 && (
                      <details className="model-card__details">
                        <summary
                          className="model-card__info-btn"
                          aria-label={`More details about ${displayTitle}`}
                          title="Model engine details"
                        >
                          <span aria-hidden="true">i</span>
                        </summary>
                        <div className="model-card__body">
                          {card.paragraphs.map((p, i) => (
                            <p key={i}>
                              <RichText text={p} />
                            </p>
                          ))}
                        </div>
                      </details>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {pricesSection && (
        <section className="city-prices" aria-labelledby="city-prices-heading">
          <div className="city-prices__inner">
            <header className="city-prices__header">
              <h2 id="city-prices-heading" className="city-prices__title">
                <span className="city-prices__title-lead">
                  {pricesSection.headingLead || pricesSection.heading}
                </span>
                {pricesSection.headingAccent ? (
                  <>
                    {" "}
                    <span className="city-prices__title-accent">
                      {pricesSection.headingAccent}
                    </span>
                  </>
                ) : null}
              </h2>
              {pricesSection.intro.map((p, idx) => (
                <p key={idx} className="city-prices__intro">
                  <RichText text={p} />
                </p>
              ))}
              <span
                className="city-s2__bar city-s2__bar--light"
                aria-hidden="true"
              />
            </header>

            {/* Desktop table */}
            <div className="price-table-wrap">
              <table className="price-table">
                <thead>
                  <tr>
                    {pricesSection.headers.map((h, i) => (
                      <th
                        key={h}
                        className={i >= 2 ? "price-table__num" : undefined}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pricesSection.rows.map((row, idx) => (
                    <tr key={`${row.code}-${idx}`}>
                      <td className="price-table__code">{row.code}</td>
                      <td>{row.engineType}</td>
                      <td className="price-table__price">{row.used}</td>
                      <td className="price-table__price">
                        {row.reconditioned}
                      </td>
                      <td className="price-table__price">{row.rebuilt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked cards (first 4 + accessible disclosure for rest) */}
            <div className="price-cards-mobile">
              {mobileInitial.map((row, idx) => (
                <MobilePriceCard
                  key={`${row.code}-${idx}`}
                  row={row}
                  index={idx}
                />
              ))}

              {mobileRest.length > 0 && (
                <details className="price-cards-more">
                  <summary className="price-cards-more__btn">
                    <span className="price-cards-more__label-more">
                      Show {mobileRest.length} more engine prices
                    </span>
                    <span className="price-cards-more__label-less">
                      Show less
                    </span>
                  </summary>
                  <div className="price-cards-more__list">
                    {mobileRest.map((row, idx) => (
                      <MobilePriceCard
                        key={`${row.code}-more-${idx}`}
                        row={row}
                        index={idx + mobileInitial.length}
                      />
                    ))}
                  </div>
                </details>
              )}
            </div>

            {(pricesSection.disclaimer.length > 0 || pricesSection.cta) && (
              <footer className="city-prices__footer">
                {pricesSection.disclaimer.map((p, idx) => (
                  <p key={idx} className="city-prices__footnote">
                    <RichText text={p} />
                  </p>
                ))}
                {pricesSection.cta && (
                  <a
                    href={pricesSection.cta.href}
                    className="city-prices__cta"
                  >
                    {pricesSection.cta.label} <span aria-hidden="true">›</span>
                  </a>
                )}
              </footer>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
