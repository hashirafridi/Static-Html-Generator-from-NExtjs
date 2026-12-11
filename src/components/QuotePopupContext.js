"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  brandFallbackModelImage,
  formatVehicleLabel,
  resolveVehicleImage,
} from "../lib/modelImageClient";

const QuotePopupContext = createContext(null);

const DEFAULT_IMAGE = "/models-images/bmw-3-series.webp";

export function QuotePopupProvider({
  children,
  defaultBrand: initialBrand = "BMW",
}) {
  const [defaultBrand, setDefaultBrand] = useState(initialBrand);
  const [state, setState] = useState({
    open: false,
    vehicleLabel: initialBrand,
    brand: initialBrand,
    model: "",
    image: brandFallbackModelImage(initialBrand) || DEFAULT_IMAGE,
    vrm: "",
  });

  const openQuote = useCallback(
    (opts = {}) => {
      const brand = opts.brand || defaultBrand;
      const model = opts.model || "";
      const vehicleLabel =
        opts.vehicleLabel ||
        formatVehicleLabel(brand, model) ||
        brand;
      const image =
        opts.image ||
        (model ? resolveVehicleImage(brand, model) : null) ||
        brandFallbackModelImage(brand) ||
        DEFAULT_IMAGE;

      setState({
        open: true,
        vehicleLabel,
        brand,
        model,
        image,
        vrm: opts.vrm || "",
      });
    },
    [defaultBrand]
  );

  const closeQuote = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const updateVehicle = useCallback((patch) => {
    setState((prev) => {
      const brand = patch.brand ?? prev.brand;
      const model = patch.model ?? prev.model;
      const vehicleLabel =
        patch.vehicleLabel ||
        formatVehicleLabel(brand, model) ||
        prev.vehicleLabel;
      const image =
        patch.image ||
        (model ? resolveVehicleImage(brand, model) : null) ||
        prev.image;
      return {
        ...prev,
        ...patch,
        brand,
        model,
        vehicleLabel,
        image,
      };
    });
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      defaultBrand,
      setDefaultBrand,
      openQuote,
      closeQuote,
      updateVehicle,
    }),
    [state, defaultBrand, openQuote, closeQuote, updateVehicle]
  );

  return (
    <QuotePopupContext.Provider value={value}>
      {children}
    </QuotePopupContext.Provider>
  );
}

export function useQuotePopup() {
  const ctx = useContext(QuotePopupContext);
  if (!ctx) {
    throw new Error("useQuotePopup must be used within QuotePopupProvider");
  }
  return ctx;
}
