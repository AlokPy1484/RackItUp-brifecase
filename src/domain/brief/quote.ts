/** Shared by the server (verification) and the UI (highlighting). Pure, no deps. */

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Regex that matches `quote` in text, tolerant only to whitespace differences. */
export function quotePattern(quote: string): RegExp | null {
  const tokens = quote.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  return new RegExp(tokens.map(escapeRe).join("\\s+"));
}

/** Returns [start, end) of the quote inside text, or null when it isn't there verbatim. */
export function findQuote(text: string, quote: string): [number, number] | null {
  const re = quotePattern(quote);
  if (!re) return null;
  const m = re.exec(text);
  return m ? [m.index, m.index + m[0].length] : null;
}
