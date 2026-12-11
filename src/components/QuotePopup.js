"use client";

import { useEffect, useId, useState } from "react";
import { useQuotePopup } from "./QuotePopupContext";
import {
  brandFallbackModelImage,
  formatVehicleLabel,
  resolveVehicleImage,
} from "../lib/modelImageClient";

const VRM_API =
  "https://api.checkcardetails.co.uk/vehicledata/vehicleregistration?apikey=157be19933d191db7628a7a7afa10bc9&vrm=";

function UkFlag() {
  return (
    <svg className="ef-popup__uj" viewBox="0 0 60 30" aria-hidden="true">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeLinecap="round" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 4h16v16H4z" strokeLinejoin="round" />
      <path d="M4 7l8 6 8-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.8 19.8 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.8 19.8 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPin() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 01-1.2 4.3A8.5 8.5 0 013.6 18L3 21l3.2-.7A8.5 8.5 0 1121 11.5z" strokeLinejoin="round" />
    </svg>
  );
}

function IconLock() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 018 0v3" strokeLinecap="round" />
    </svg>
  );
}

function IconEngine() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" strokeLinecap="round" />
    </svg>
  );
}

function IconFuel() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 20V7a2 2 0 012-2h7a2 2 0 012 2v13" strokeLinecap="round" />
      <path d="M4 20h11M14 10h2.5A2.5 2.5 0 0119 12.5V17a2 2 0 002 2h0a1 1 0 001-1v-5.5L19 10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconColour() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function formatPlate(vrm) {
  const raw = String(vrm || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (raw.length > 4) return `${raw.slice(0, 4)} ${raw.slice(4)}`;
  return raw;
}

export default function QuotePopup() {
  const {
    open,
    closeQuote,
    brand,
    model,
    vrm: initialVrm,
    updateVehicle,
  } = useQuotePopup();

  const formId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postcode, setPostcode] = useState("");
  const [remarks, setRemarks] = useState("");
  const [vrm, setVrm] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [fetched, setFetched] = useState(false);
  const [details, setDetails] = useState(null);

  function resetLookupUi(nextVrm = "") {
    setFetched(false);
    setDetails(null);
    setLookupError("");
    setVrm(nextVrm);
  }

  async function runLookup(rawVrm, { silentEmpty = false } = {}) {
    const cleaned = String(rawVrm || "")
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");

    if (!cleaned) {
      if (!silentEmpty) {
        setLookupError("Please enter a vehicle registration number.");
      }
      return false;
    }

    setLookupBusy(true);
    setLookupError("");

    try {
      const res = await fetch(VRM_API + encodeURIComponent(cleaned));
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Invalid registration number.");
      }

      const make = data.make || brand || "";
      const series = data.model || model || "";
      const year = data.yearOfManufacture || data.year || "";
      const engine =
        data.engineCapacity || data.engine || data.engineNumber || "—";
      const fuel = data.fuelType || data.fuel || "—";
      const colour = data.colour || data.color || "—";
      const nextImage =
        resolveVehicleImage(make, series) || brandFallbackModelImage(make);

      const nextDetails = {
        vrm: cleaned,
        make,
        series,
        label: formatVehicleLabel(make, series),
        year: year || "—",
        engine: engine || "—",
        fuel: fuel || "—",
        colour: colour || "—",
        image: nextImage,
      };

      setDetails(nextDetails);
      setFetched(true);
      setVrm(cleaned);
      updateVehicle({
        brand: make,
        model: series,
        vehicleLabel: nextDetails.label,
        image: nextImage,
        vrm: cleaned,
      });
      return true;
    } catch (err) {
      setFetched(false);
      setDetails(null);
      setLookupError(
        err?.message || "Please enter a valid UK registration number."
      );
      return false;
    } finally {
      setLookupBusy(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setName("");
    setEmail("");
    setPhone("");
    setPostcode("");
    setRemarks("");
    resetLookupUi(initialVrm || "");
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialVrm]);

  useEffect(() => {
    if (!open || !initialVrm) return;
    let cancelled = false;
    (async () => {
      const ok = await runLookup(initialVrm, { silentEmpty: true });
      if (cancelled && !ok) return;
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialVrm]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeQuote();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeQuote]);

  if (!open) return null;

  function onSubmit(e) {
    e.preventDefault();
    // Submit wiring later
  }

  return (
    <div className="ef-popup" role="presentation">
      <button
        type="button"
        className="ef-popup__backdrop"
        aria-label="Close quote form"
        onClick={closeQuote}
      />
      <div
        className="ef-popup__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${formId}-title`}
      >
        <header className="ef-popup__head">
          <button
            type="button"
            className="ef-popup__close"
            aria-label="Close"
            onClick={closeQuote}
          >
            ×
          </button>
          <h2 id={`${formId}-title`} className="ef-popup__title">
            Get My Vehicle <span className="ef-popup__accent">Information</span>
          </h2>
          <p className="ef-popup__sub">
            Enter your vehicle registration to find best replacement engine
            quote.
          </p>
        </header>

        <form className="ef-popup__form" onSubmit={onSubmit}>
          {!fetched ? (
            <div className="ef-popup__vrm-stage">
              <div className="ef-popup__plate">
                <span className="ef-popup__flag" aria-hidden="true">
                  <UkFlag />
                  <span>UK</span>
                </span>
                <input
                  type="text"
                  name="vrm"
                  className="vehicle-inp"
                  placeholder="REG HERE"
                  autoComplete="off"
                  maxLength={8}
                  spellCheck={false}
                  inputMode="text"
                  autoCapitalize="characters"
                  value={vrm}
                  onChange={(e) => setVrm(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      runLookup(vrm);
                    }
                  }}
                />
              </div>
              <button
                type="button"
                className="ef-popup__instant"
                onClick={() => runLookup(vrm)}
                disabled={lookupBusy}
              >
                {lookupBusy ? "Finding…" : "Get Instant Quote"}{" "}
                <span aria-hidden="true">→</span>
              </button>
              {lookupError ? (
                <p className="ef-popup__error" role="alert">
                  {lookupError}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="ef-popup__vehicle">
              <div className="ef-popup__vehicle-media">
                <img
                  src={
                    details?.image ||
                    brandFallbackModelImage(details?.make || brand)
                  }
                  alt={details?.label || "Vehicle"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = brandFallbackModelImage(
                      details?.make || brand
                    );
                  }}
                />
              </div>
              <div className="ef-popup__vehicle-body">
                <div className="ef-popup__mini-plate" aria-hidden="true">
                  <span className="ef-popup__mini-flag">
                    <UkFlag />
                    <span>UK</span>
                  </span>
                  <span className="ef-popup__mini-reg">
                    {formatPlate(details?.vrm || vrm)}
                  </span>
                </div>
                <p className="ef-popup__vehicle-name">
                  {details?.label || "Vehicle found"}
                </p>
                <dl className="ef-popup__specs">
                  <div>
                    <dt>
                      <IconCalendar /> Year
                    </dt>
                    <dd>{details?.year || "—"}</dd>
                  </div>
                  <div>
                    <dt>
                      <IconEngine /> Engine
                    </dt>
                    <dd>{details?.engine || "—"}</dd>
                  </div>
                  <div>
                    <dt>
                      <IconFuel /> Fuel
                    </dt>
                    <dd>{details?.fuel || "—"}</dd>
                  </div>
                  <div>
                    <dt>
                      <IconColour /> Colour
                    </dt>
                    <dd>{details?.colour || "—"}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  className="ef-popup__change"
                  onClick={() => resetLookupUi(details?.vrm || vrm)}
                >
                  Change registration
                </button>
              </div>
            </div>
          )}

          <div className="ef-popup__details">
            <h3 className="ef-popup__details-title">Enter Your Details</h3>
            <div className="ef-popup__grid">
              <label className="ef-popup__field">
                <span className="ef-popup__icon" aria-hidden="true">
                  <IconUser />
                </span>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="John Smith"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="ef-popup__field">
                <span className="ef-popup__icon" aria-hidden="true">
                  <IconMail />
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="john@example.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label className="ef-popup__field">
                <span className="ef-popup__icon" aria-hidden="true">
                  <IconPhone />
                </span>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="07XXXXXXXXX"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>

              <label className="ef-popup__field">
                <span className="ef-popup__icon" aria-hidden="true">
                  <IconPin />
                </span>
                <input
                  type="text"
                  name="postcode"
                  required
                  placeholder="W12 9AB"
                  autoComplete="postal-code"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                />
              </label>
            </div>

            <label className="ef-popup__field ef-popup__field--area">
              <span className="ef-popup__icon" aria-hidden="true">
                <IconChat />
              </span>
              <textarea
                name="remarks"
                rows={3}
                placeholder="Anything we should know."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </label>
          </div>

          <button type="submit" className="ef-popup__submit">
            <span className="ef-popup__submit-icon" aria-hidden="true">
              <IconEngine />
            </span>
            Get Your Free Replacement Engine Quote{" "}
            <span aria-hidden="true">→</span>
          </button>

          <p className="ef-popup__trust">
            <span className="ef-popup__trust-icon" aria-hidden="true">
              <IconLock />
            </span>
            Your details are secure, no spam — genuine quote from UK vetted
            engine specialists only.
          </p>
        </form>
      </div>
    </div>
  );
}
