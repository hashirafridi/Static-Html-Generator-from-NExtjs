"use client";

import { useEffect } from "react";
import { useQuotePopup } from "./QuotePopupContext";

/** Syncs city-page brand into the quote popup defaults. */
export default function QuoteBrandSync({ brand }) {
  const { setDefaultBrand } = useQuotePopup();

  useEffect(() => {
    if (brand) setDefaultBrand(brand);
  }, [brand, setDefaultBrand]);

  return null;
}
