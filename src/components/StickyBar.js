"use client";

import { useQuotePopup } from "./QuotePopupContext";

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

/**
 * Compact sticky bar (not a full navbar).
 * Mobile: logo + tagline | phone + WhatsApp + menu
 * Desktop: logo | yellow VRM plate | phone + WhatsApp + menu
 * Enter on VRM opens the quote popup (no side button).
 */
export default function StickyBar() {
  const { openQuote, defaultBrand } = useQuotePopup();

  const openFromVrm = () => {
    const input = document.getElementById("vehicle-input1");
    const vrm = (input?.value || "").trim().toUpperCase();
    openQuote({ brand: defaultBrand, vrm });
  };

  return (
    <header className="ef-sticky" role="banner">
      <div className="ef-sticky__inner">
        <a href="/" className="ef-sticky__brand" aria-label="Engine Finders home">
          <img
            className="ef-sticky__logo"
            src="/asset/img/logo.png"
            alt="Engine Finders"
            width={160}
            height={40}
          />
          <span className="ef-sticky__tagline">Best Engine Quotes Guaranteed</span>
        </a>

        <div className="ef-sticky__vrm">
          <div className="ef-sticky__plate">
            <span className="ef-sticky__flag" aria-hidden="true">
              <UkFlag />
              <span className="ef-sticky__gb-label">UK</span>
            </span>
            <input
              id="vehicle-input1"
              type="text"
              className="ef-sticky__input vehicle-inp"
              placeholder="REG HERE"
              autoComplete="off"
              maxLength={8}
              spellCheck={false}
              inputMode="text"
              autoCapitalize="characters"
              onFocus={(e) => {
                e.target.dataset.ph = e.target.placeholder;
                e.target.placeholder = "";
              }}
              onBlur={(e) => {
                e.target.placeholder = e.target.dataset.ph || "REG HERE";
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  openFromVrm();
                }
              }}
            />
          </div>
        </div>

        <div className="ef-sticky__actions">
          <a
            href="tel:+442034884649"
            className="ef-sticky__icon-btn"
            aria-label="Call us"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.8 19.8 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.8 19.8 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a
            href="https://wa.me/447311343662"
            className="ef-sticky__icon-btn ef-sticky__icon-btn--wa"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp us"
          >
            <i className="fa-brands fa-whatsapp" aria-hidden="true" />
          </a>
          <button
            type="button"
            className="ef-sticky__menu"
            aria-label="Open menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
