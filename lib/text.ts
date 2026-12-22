export function decodeHtmlEntities(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_match, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_match, code: string) => String.fromCodePoint(Number.parseInt(code, 10)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

/** Short forms whose full stop does not end a sentence. */
const ABBREVIATION =
  /(?:^|[\s(“"‘])(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|Mr|Mrs|Ms|Dr|Gov|Lt|Sen|Rep|Assemb|Atty|Sgt|Capt|Cmdr|Gen|Col|St|Ave|Blvd|Jr|Sr|No|Nos|vs|Inc|Co|Corp|Dept|approx|[A-Z]|(?:[A-Za-z]\.)+[A-Za-z])$/;

/** Where each sentence of a paragraph begins, the first included. */
function sentenceStarts(part: string) {
  const starts = [0];
  for (const stop of part.matchAll(/([.?!;])[”"’)]*\s+/g)) {
    if (stop[1] === '.' && ABBREVIATION.test(part.slice(0, stop.index)))
      continue;
    starts.push(stop.index + stop[0].length);
  }
  return starts;
}

/**
 * The sentence around a mention, trimmed to something a list can show, with
 * the mention's position inside it.
 */
export function excerptAround(part: string, start: number, end: number) {
  const starts = sentenceStarts(part);
  const sentenceStart = starts.findLast((at) => at <= start) ?? 0;
  const sentenceEnd = starts.find((at) => at >= end) ?? part.length;
  let from = sentenceStart;
  let to = sentenceEnd;
  const MAX = 260;
  if (to - from > MAX) {
    from = Math.max(from, start - 110);
    to = Math.min(to, end + 140);
  }
  const lead = from > sentenceStart ? '…' : '';
  const tail = to < sentenceEnd ? '…' : '';
  const raw = part.slice(from, to);
  const trimmed = raw.length - raw.trimStart().length;
  const markStart = lead.length + (start - from - trimmed);
  return {
    text: `${lead}${raw.trim()}${tail}`,
    markStart,
    markEnd: markStart + (end - start),
  };
}
