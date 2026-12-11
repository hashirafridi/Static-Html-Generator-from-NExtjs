"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuotePopup } from "./QuotePopupContext";

const SERVICE_ICONS = {
  used: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3L2 8.5l10 5.5 10-5.5L12 3z" />
      <path d="M2 12.5l10 5.5 10-5.5" />
      <path d="M2 16.5l10 5.5 10-5.5" />
    </svg>
  ),
  reconditioned: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  rebuilt: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
    </svg>
  ),
};

function serviceKey(title) {
  const t = title.toLowerCase();
  if (t.includes("rebuilt")) return "rebuilt";
  if (t.includes("reconditioned")) return "reconditioned";
  return "used";
}

function tabLabel(title) {
  const key = serviceKey(title);
  if (key === "rebuilt") return "Rebuilt";
  if (key === "reconditioned") return "Reconditioned";
  return "Used";
}

function titleLines(title) {
  if (/^used engines$/i.test(title)) return ["Used", "Engines"];
  if (/reconditioned/i.test(title)) return ["Reconditioned", "Engines"];
  if (/rebuilt/i.test(title)) return ["Rebuilt", "Supply & Fit"];
  const parts = title.split(/\s+/);
  if (parts.length <= 2) return [title];
  return [parts.slice(0, -1).join(" "), parts[parts.length - 1]];
}

function UkFlag() {
  return (
    <svg className="reg-plate__uj" viewBox="0 0 60 30" aria-hidden="true">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

const VRM_CONTROL_IDS = {
  primary: { input: "vehicle-input" },
  mobile: { input: "vehicle-input2" },
};

function QuoteForm({ variant = "primary", brand }) {
  const ids = VRM_CONTROL_IDS[variant] || VRM_CONTROL_IDS.primary;
  const { openQuote } = useQuotePopup();

  const openFromHero = () => {
    const input = document.getElementById(ids.input);
    const vrm = (input?.value || "").trim().toUpperCase();
    openQuote({ brand, vrm });
  };

  return (
    <div className="quote-box__form">
      <label className="sr-only" htmlFor={ids.input}>
        Vehicle registration
      </label>
      <div className="reg-plate">
        <span className="reg-plate__flag" aria-hidden="true">
          <UkFlag />
          <span className="reg-plate__gb">UK</span>
        </span>
        <input
          id={ids.input}
          name="vrm"
          type="text"
          placeholder="REG HERE"
          className="reg-plate__input vehicle-inp"
          autoComplete="off"
          maxLength={8}
          spellCheck={false}
          inputMode="text"
          autoCapitalize="characters"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              openFromHero();
            }
          }}
        />
      </div>
      <button type="button" className="quote-box__cta" onClick={openFromHero}>
        Get Free Quote <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}

function TrustBadges({ stacked = false }) {
  return (
    <ul className={`quote-box__trust${stacked ? " quote-box__trust--stacked" : ""}`}>
      <li>
        <span className="quote-box__trust-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </span>
        <span>
          Reconditioned
          <br />
          {stacked ? "Specialists" : "Engine Specialists"}
        </span>
      </li>
      <li>
        <span className="quote-box__trust-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </span>
        <span>
          15 Years
          <br />
          Experience
        </span>
      </li>
      <li>
        <span className="quote-box__trust-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </span>
        <span>
          100s of
          <br />
          UK Suppliers
        </span>
      </li>
    </ul>
  );
}

function PriceCard({ service }) {
  const key = serviceKey(service.title);
  const lines = titleLines(service.title);

  return (
    <article className="price-card">
      <div className="price-card__heading">
        <span className="price-card__icon" aria-hidden="true">
          {SERVICE_ICONS[key]}
        </span>
        <h2 className="price-card__title">
          {lines.map((line) => (
            <span key={line} className="price-card__title-line">
              {line}
            </span>
          ))}
        </h2>
      </div>
      <span className="price-card__bar" aria-hidden="true" />
      <p className="price-card__label">{service.label}</p>
      <ul className="price-card__list">
        {service.items.map((item, idx) => (
          <li
            key={`${service.title}-${item.code || item.name}`}
            className={idx < service.items.length - 1 ? "price-card__row" : undefined}
          >
            <span className="price-card__name">{item.name}:</span>
            <strong className="price-card__price">{item.price}</strong>
          </li>
        ))}
      </ul>
    </article>
  );
}

function MobilePricingTabs({ services }) {
  const [active, setActive] = useState(0);
  const service = services[active] || services[0];
  if (!service) return null;

  const key = serviceKey(service.title);

  return (
    <div className="mobile-pricing">
      <div className="mobile-pricing__tabs" role="tablist" aria-label="Engine pricing tiers">
        {services.map((s, idx) => {
          const selected = idx === active;
          return (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`mobile-pricing__tab${selected ? " is-active" : ""}`}
              onClick={() => setActive(idx)}
            >
              {tabLabel(s.title)}
            </button>
          );
        })}
      </div>

      <div className="mobile-pricing__panel" role="tabpanel">
        <div className="mobile-pricing__heading">
          <span className="price-card__icon" aria-hidden="true">
            {SERVICE_ICONS[key]}
          </span>
          <div>
            <h3 className="mobile-pricing__title">{service.title}</h3>
            <p className="price-card__label">{service.label}</p>
          </div>
        </div>
        <span className="price-card__bar" aria-hidden="true" />
        <ul className="price-card__list">
          {service.items.map((item, idx) => (
            <li
              key={`${service.title}-m-${item.code || item.name}`}
              className={idx < service.items.length - 1 ? "price-card__row" : undefined}
            >
              <span className="price-card__name">{item.name}:</span>
              <strong className="price-card__price">{item.price}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function CityHero({ data }) {
  const { titleBeforeCity, city, subtitle, services, models } = data;
  const cityImage = data.cityImage || "/SLS-AMG.webp";

  return (
    <section className="city-hero" aria-label="City page hero">

      {/* ——— Desktop ——— */}
      <div className="city-hero__desktop">
        <div className="city-hero__backdrop" aria-hidden="true">
          <div className="city-hero__bg-photo">
            <Image
              src={cityImage}
              alt=""
              fill
              priority
              sizes="(max-width: 900px) 100vw, 860px"
              quality={100}
              className="city-hero__bg-img"
            />
          </div>
          <div className="city-hero__bg-fade" />
        </div>

        <div className="city-hero__inner">
          <div className="city-hero__top">
            <div className="city-hero__copy">
              <h1 className="city-hero__title">
                {titleBeforeCity}{" "}
                <span className="city-hero__city">{city}</span>
              </h1>
              <span className="city-hero__bar" aria-hidden="true" />
              <p className="city-hero__subtitle">{subtitle}</p>
            </div>
          </div>

          <div className="city-hero__panel">
            {services.map((service) => (
              <PriceCard key={service.title} service={service} />
            ))}

            <aside className="quote-box">
              <div>
                <h2 className="quote-box__title">
                  Enter Your Vehicle Registration
                </h2>
                <p className="quote-box__sub">
                  To Find The Best Supplier Near You
                </p>
                <QuoteForm variant="primary" brand={data.brand} />
              </div>
              <TrustBadges />
            </aside>
          </div>

          {models.length > 0 && (
            <nav className="city-hero__models" aria-label="Models covered">
              {models.map((model, i) => (
                <span key={model} className="city-hero__model">
                  {i > 0 && (
                    <span className="city-hero__dot" aria-hidden="true">
                      •
                    </span>
                  )}
                  {model}
                </span>
              ))}
            </nav>
          )}
        </div>
      </div>

      {/* ——— Mobile ——— */}
      <div className="city-hero__mobile">
        <div className="city-hero__mobile-banner">
          <Image
            src={cityImage}
            alt=""
            fill
            sizes="100vw"
            quality={100}
            className="city-hero__mobile-banner-img"
            priority
          />
          <div className="city-hero__mobile-banner-fade" aria-hidden="true" />
          <div className="city-hero__mobile-header">
            <h1 className="city-hero__title">
              {titleBeforeCity}{" "}
              <span className="city-hero__city">{city}</span>
            </h1>
            <span className="city-hero__bar" aria-hidden="true" />
            <p className="city-hero__subtitle">{subtitle}</p>
          </div>
        </div>

        <div className="city-hero__mobile-stack">
          <aside className="quote-box quote-box--mobile">
            <div>
              <h2 className="quote-box__title">
                Enter Your Vehicle Registration
              </h2>
              <p className="quote-box__sub">
                To Find The Best Supplier Near You
              </p>
            </div>
            <QuoteForm variant="mobile" brand={data.brand} />
            <TrustBadges stacked />
          </aside>

          <MobilePricingTabs services={services} />

          {models.length > 0 && (
            <div className="city-hero__mobile-models">
              <p className="city-hero__mobile-models-label">Supported models</p>
              <div className="city-hero__pills">
                {models.map((model) => (
                  <span key={model} className="city-hero__pill">
                    {model}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
