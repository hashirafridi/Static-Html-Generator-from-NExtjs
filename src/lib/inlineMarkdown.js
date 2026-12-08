/**
 * Split a markdown paragraph into plain text and link/strong segments.
 */
export function parseInlineMarkdown(text) {
  const segments = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(String(text || ""))) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        value: text.slice(lastIndex, match.index),
      });
    }
    if (match[1] && match[2]) {
      segments.push({
        type: "link",
        label: match[1].trim(),
        href: match[2].trim(),
      });
    } else if (match[3]) {
      segments.push({
        type: "strong",
        value: match[3],
      });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < String(text || "").length) {
    segments.push({
      type: "text",
      value: String(text).slice(lastIndex),
    });
  }

  return segments;
}
