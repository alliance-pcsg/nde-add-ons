import type {
  ExternalSearchTarget,
  ExternalSearchTargetType,
  QuerySegment,
} from './external-search-menu.types';
import type { PrimoSearchState } from './primo-query.util';

type UrlBuilder = (target: ExternalSearchTarget, search: PrimoSearchState) => string;

const DEFAULT_BASE_URLS: Record<ExternalSearchTargetType, string> = {
  googleScholar: 'https://scholar.google.com/scholar?q=',
  worldcat: 'https://search.worldcat.org/search?q=',
};

const enc = encodeURIComponent;

/** Primo field -> WorldCat index code. Unlisted fields fall back to keyword. */
const WORLDCAT_FIELDS: Record<string, string> = {
  any: 'kw',
  creator: 'au',
  ftext: 'kw',
  holding_call_number: 'kw',
  isbn: 'bn',
  issn: 'n2',
  lds02: 'kw',
  lds03: 'se',
  lds63: 'su',
  ocolc: 'no',
  sub: 'su',
  title: 'ti',
};

/** "a AND b OR c" — the operator stored on a segment joins it to the next segment. */
function booleanString(segments: QuerySegment[]): string {
  return segments
    .map((s, i) => `${i > 0 ? ` ${segments[i - 1].operator} ` : ''}${s.term}`)
    .join('');
}

/** Keeps whole segments until the word budget is spent (always at least one). */
function limitByWordCount(segments: QuerySegment[], maxWords: number): QuerySegment[] {
  const kept: QuerySegment[] = [];
  let words = 0;
  for (const segment of segments) {
    const count = segment.term.split(/\s+/).length;
    if (words + count > maxWords) {
      break;
    }
    kept.push(segment);
    words += count;
  }
  return kept.length > 0 ? kept : segments.slice(0, 1);
}

const BUILDERS: Record<ExternalSearchTargetType, UrlBuilder> = {
  googleScholar: (target, { segments }) => target.baseUrl! + enc(booleanString(segments)),

  worldcat: (target, { segments }) => {
    const kept = limitByWordCount(segments, target.maxWords ?? 40);
    return (
      target.baseUrl! +
      kept
        .map((s, i) => {
          const join = i > 0 ? `%20${kept[i - 1].operator}%20%20` : '';
          const term = s.field === 'ocolc' ? s.term.replace(/^\(OCoLC\)/i, '') : s.term;
          return `${join}${WORLDCAT_FIELDS[s.field] ?? 'kw'}:${enc(term)}`;
        })
        .join('')
    );
  },
};

/** Returns the target's search URL, or undefined if the target is misconfigured. */
export function buildTargetUrl(
  target: ExternalSearchTarget,
  search: PrimoSearchState,
): string | undefined {
  const builder = BUILDERS[target.type];
  const baseUrl = target.baseUrl ?? DEFAULT_BASE_URLS[target.type];
  if (!builder || !baseUrl) {
    console.warn('[orca-external-search-menu] Skipping misconfigured target:', target);
    return undefined;
  }
  return builder({ ...target, baseUrl }, search);
}
