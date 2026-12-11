"use client";

import { QuotePopupProvider } from "./QuotePopupContext";
import QuotePopup from "./QuotePopup";
import StickyBar from "./StickyBar";

/**
 * Client shell: sticky bar + quote popup provider for all pages.
 * Pass defaultBrand from the city page when available.
 */
export default function QuoteShell({ children, defaultBrand = "BMW" }) {
  return (
    <QuotePopupProvider defaultBrand={defaultBrand}>
      <StickyBar />
      {children}
      <QuotePopup />
    </QuotePopupProvider>
  );
}
