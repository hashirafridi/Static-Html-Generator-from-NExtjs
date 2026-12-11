"use client";

import { useEffect, useRef, useState } from "react";
import { parseInlineMarkdown } from "../lib/inlineMarkdown";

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

/**
 * Normal line-clamp + see more on one flowing paragraph.
 * @param {string[]} paragraphs
 * @param {number} [lines=3]
 * @param {string} [className]
 * @param {"section"|"card"} [tone="section"] — card uses white fade behind the button
 */
export default function IntroSeeMore({
  paragraphs = [],
  lines = 3,
  className = "",
  tone = "section",
}) {
  const [expanded, setExpanded] = useState(false);
  const [needsToggle, setNeedsToggle] = useState(false);
  const clampRef = useRef(null);

  const items = (paragraphs || []).filter(Boolean);
  const joined = items.join(" ");

  useEffect(() => {
    const el = clampRef.current;
    if (!el) return;

    const measure = () => {
      if (expanded) {
        setNeedsToggle(true);
        return;
      }
      setNeedsToggle(el.scrollHeight > el.clientHeight + 1);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded, joined, lines]);

  if (!items.length) return null;

  return (
    <div
      className={`ef-clamp${expanded ? " is-expanded" : " is-clamped"}${tone === "card" ? " ef-clamp--card" : ""}${className ? ` ${className}` : ""}`}
    >
      {expanded ? (
        <div className="ef-clamp__expanded">
          {items.map((p, i) => (
            <p key={i} className="ef-clamp__p">
              <RichText text={p} />
            </p>
          ))}
        </div>
      ) : (
        <p
          ref={clampRef}
          className="ef-clamp__p ef-clamp__p--clamp"
          style={{ WebkitLineClamp: lines, lineClamp: String(lines) }}
        >
          <RichText text={joined} />
        </p>
      )}
      {needsToggle ? (
        <button
          type="button"
          className="ef-clamp__more"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "see less" : "see more"}
        </button>
      ) : null}
    </div>
  );
}
