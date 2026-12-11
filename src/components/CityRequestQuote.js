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

function UkFlag() {
  return (
    <svg className="city-s11__flag" viewBox="0 0 60 30" aria-hidden="true">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

const ICONS = {
  car: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 14l1.5-4.5A2 2 0 016.4 8h11.2a2 2 0 011.9 1.5L21 14" />
      <path d="M5 14h14v4H5z" />
      <circle cx="7.5" cy="18" r="1.5" />
      <circle cx="16.5" cy="18" r="1.5" />
    </svg>
  ),
  wrench: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  clipboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  ),
  handshake: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 17l-2 2a2.8 2.8 0 01-4 0l-1-1a2.8 2.8 0 010-4l2.5-2.5" />
      <path d="M13 7l2-2a2.8 2.8 0 014 0l1 1a2.8 2.8 0 010 4L17 12.5" />
      <path d="M8.5 12.5l3 3 5-5 2 2" />
    </svg>
  ),
};

export default function CityRequestQuote({
  section,
  cityImage,
  brand: pageBrand,
}) {
  if (!section) return null;

  const {
    headingLead,
    headingAccent,
    intro,
    steps = [],
    brand: sectionBrand,
    city,
    models = [],
    engineOptions = [],
  } = section;
  const brand = pageBrand || sectionBrand;
  const headerImage = cityImage || "/SLS-AMG.webp";

  const postcodePlaceholder = city
    ? `${city} Postcode (e.g. B1 1AA)`
    : "Enter Postcode";

  return (
    <section
      className="city-s11"
      id="engine-quote"
      aria-labelledby="city-s11-heading"
    >
      <div className="city-s11__inner">
        <div className="city-s11__photo" aria-hidden="true">
          <Image
            src={headerImage}
            alt=""
            fill
            sizes="(max-width: 900px) 40vw, 360px"
            quality={90}
            className="city-s11__photo-img"
          />
        </div>

        <div className="city-s11__copy">
          <header className="city-s11__brand">
            <span className="city-s11__logo-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" strokeLinecap="round" />
              </svg>
            </span>
            <span className="city-s11__logo">ENGINE FINDERS</span>
          </header>
          <h2 id="city-s11-heading" className="city-s11__title">
            <span className="city-s11__title-lead">{headingLead}</span>
            {headingAccent ? (
              <>
                {" "}
                <span className="city-s11__title-accent">{headingAccent}</span>
              </>
            ) : null}
          </h2>
          <span className="city-s11__bar" aria-hidden="true" />
          {intro ? (
            <p className="city-s11__lede">
              <RichText text={intro} />
            </p>
          ) : null}
        </div>

        <div className="city-s11__grid">
          <ol className="city-s11__steps">
            {steps.map((step, i) => (
              <li key={`${step.title}-${i}`} className="quote-step">
                <span className="quote-step__num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="quote-step__icon" aria-hidden="true">
                  {ICONS[step.icon] || ICONS.car}
                </span>
                <div className="quote-step__body">
                  <h3 className="quote-step__title">{step.title}</h3>
                  {step.text ? (
                    <p className="quote-step__text">
                      <RichText text={step.text} />
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>

          <aside className="city-s11__form-card" aria-label="Start your enquiry">
            <div className="city-s11__form-head">
              <span className="city-s11__form-head-icon" aria-hidden="true">
                {ICONS.car}
              </span>
              <span>Start Your Enquiry</span>
            </div>

            <form className="city-s11__form" action="#" method="get">
              <label className="sr-only" htmlFor="s11-reg">
                Vehicle registration
              </label>
              <div className="city-s11__reg">
                <span className="city-s11__reg-flag" aria-hidden="true">
                  <UkFlag />
                  <span>UK</span>
                </span>
                <input
                  id="s11-reg"
                  name="reg"
                  type="text"
                  placeholder="Enter Registration (e.g. AB12 CDE)"
                  className="city-s11__reg-input"
                  autoComplete="off"
                  maxLength={10}
                />
              </div>

              <label className="sr-only" htmlFor="s11-postcode">
                Postcode
              </label>
              <div className="city-s11__field">
                <span className="city-s11__field-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="10" r="2.2" />
                  </svg>
                </span>
                <input
                  id="s11-postcode"
                  name="postcode"
                  type="text"
                  placeholder={postcodePlaceholder}
                  className="city-s11__input"
                  autoComplete="postal-code"
                />
              </div>

              <label className="sr-only" htmlFor="s11-brand">
                Brand
              </label>
              <div className="city-s11__select-wrap">
                <select
                  id="s11-brand"
                  name="brand"
                  className="city-s11__select"
                  defaultValue={brand || ""}
                >
                  <option value={brand || ""}>{brand || "Select Brand"}</option>
                  {["BMW", "Jaguar", "Land Rover", "Mercedes-Benz"]
                    .filter((b) => b !== brand)
                    .map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                </select>
              </div>

              <label className="sr-only" htmlFor="s11-model">
                Model
              </label>
              <div className="city-s11__select-wrap">
                <select id="s11-model" name="model" className="city-s11__select" defaultValue="">
                  <option value="" disabled>
                    Select Model
                  </option>
                  {models.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <label className="sr-only" htmlFor="s11-engine">
                Engine option
              </label>
              <div className="city-s11__select-wrap">
                <select
                  id="s11-engine"
                  name="engineOption"
                  className="city-s11__select"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select Engine Option
                  </option>
                  {engineOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <OpenQuoteButton className="city-s11__cta" brand={brand}>
                Get Your Engine Quote <span aria-hidden="true">›</span>
              </OpenQuoteButton>
            </form>
          </aside>
        </div>
      </div>
    </section>
  );
}
