"use client";

import { useQuotePopup } from "./QuotePopupContext";

/**
 * Makes any CTA / card open the quote popup.
 * Renders as <button> by default, or as="div" / as="span" for card wrappers.
 */
export default function OpenQuoteButton({
  as = "button",
  className,
  children,
  vehicleLabel,
  brand,
  model,
  image,
  vrm,
  type = "button",
  ...rest
}) {
  const { openQuote } = useQuotePopup();
  const Comp = as;

  const trigger = (e) => {
    if (rest.onClick) rest.onClick(e);
    if (e?.defaultPrevented) return;
    openQuote({ vehicleLabel, brand, model, image, vrm });
  };

  const onKeyDown = (e) => {
    if (as === "button") return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      trigger(e);
    }
  };

  return (
    <Comp
      {...rest}
      className={className}
      type={as === "button" ? type : undefined}
      role={as === "button" ? undefined : "button"}
      tabIndex={as === "button" ? undefined : 0}
      onClick={trigger}
      onKeyDown={onKeyDown}
    >
      {children}
    </Comp>
  );
}
