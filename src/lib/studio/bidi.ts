// Splits a translated string into plain text and technical runs (standard numbers, model names,
// units, trade terms) so right-to-left pages can isolate each run. Without that, "20'GP" reads as
// "GP'20" and "EN 10204 3.1" can be reordered inside an Arabic, Persian or Urdu sentence.

export interface BidiPart {
  text: string;
  ltr: boolean;
}

// Starts at a Latin letter or digit and keeps going through the joiners a designation uses.
// A space or a spaced slash belongs to the run only when more Latin text follows.
const RUN = /[A-Za-z0-9](?:[A-Za-z0-9²³'’./\-×+]|\s?\/\s?(?=[A-Za-z0-9])|\s(?=[A-Za-z0-9]))*/g;
// Punctuation that ends a sentence or a clause stays outside the run.
const TRAILING = /[./\-+’]+$/;

export function splitTechnical(text: string): BidiPart[] {
  const parts: BidiPart[] = [];
  let last = 0;
  for (const match of text.matchAll(RUN)) {
    const run = match[0].replace(TRAILING, "");
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: text.slice(last, at), ltr: false });
    parts.push({ text: run, ltr: true });
    last = at + run.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), ltr: false });
  return parts;
}
