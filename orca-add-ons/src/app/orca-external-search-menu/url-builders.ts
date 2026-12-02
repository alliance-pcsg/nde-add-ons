import type {
  ExternalSearchTarget,
  ExternalSearchTargetType,
  QuerySegment,
} from './external-search-menu.types';
import type { PrimoSearchState } from './primo-query.util';

type UrlBuilder = (target: ExternalSearchTarget, search: PrimoSearchState) => string;

const DEFAULT_BASE_URLS: Partial<Record<ExternalSearchTargetType, string>> = {
  hathitrust: 'https://catalog.hathitrust.org/Search/Home?adv=1',
  internetArchive: 'https://archive.org/search',
  worldcat: 'https://search.worldcat.org/search?q=',
};

const enc = encodeURIComponent;

/** Primo field -> target field code. Unlisted fields fall back to the keyword index. */
const FIELD_MAPS = {
  ebsco: { any: 'TX', creator: 'AU', isbn: 'IB', issn: 'IS', title: 'TI', sub: 'SU' },
  hathitrust: {
    any: 'ocr',
    creator: 'author',
    isbn: 'isn',
    issn: 'isn',
    ocolc: 'isn',
    sub: 'subject',
    title: 'title',
  },
  bibliocommons: {
    any: 'anywhere',
    creator: 'contributor',
    isbn: 'identifier',
    issn: 'identifier',
    sub: 'subject',
    title: 'title',
  },
  vufind: {
    any: 'AllFields',
    creator: 'Author',
    isbn: 'ISN',
    issn: 'ISN',
    sub: 'Subject',
    title: 'Title',
  },
  worldcat: {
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
  },
};

const DEFAULT_FIELDS = {
  ebsco: 'TX',
  hathitrust: 'all',
  bibliocommons: 'anywhere',
  vufind: 'AllFields',
  worldcat: 'kw',
};

function mapField(platform: keyof typeof FIELD_MAPS, field: string): string {
  return (FIELD_MAPS[platform] as Record<string, string>)[field] ?? DEFAULT_FIELDS[platform];
}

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

/** Turns Primo natural-language expansions like `(a) OR (b)` into `"a" OR "b"` for HathiTrust. */
function simplifyNaturalLanguageTerm(term: string): string {
  if (!/^\s*\([^()]+\)(\s+OR\s+\([^()]+\))*\s*$/i.test(term)) {
    return term;
  }
  return term
    .split(/\s+OR\s+/i)
    .map((part) => `"${part.trim().replace(/^\(/, '').replace(/\)$/, '').trim()}"`)
    .join(' OR ');
}

const BUILDERS: Record<ExternalSearchTargetType, UrlBuilder> = {
  ebsco: (target, { segments }) =>
    target.baseUrl! +
    segments
      .map((s, i) => {
        const join = i > 0 ? `+${segments[i - 1].operator}+` : '';
        return `${join}${mapField('ebsco', s.field)}+${enc(s.term).replace(/%20/g, '+')}`;
      })
      .join(''),

  keyword: (target, { segments }) => target.baseUrl! + enc(booleanString(segments)),

  hathitrust: (target, { segments }) => {
    let base = target.baseUrl!;
    if (target.fullTextOnly ?? true) {
      base += '&setft=true&ft=ft';
    }
    // HathiTrust rejects duplicate field/term rows, which natural-language searches can produce.
    const seen = new Set<string>();
    const rows = segments
      .map((s) => ({
        type: mapField('hathitrust', s.field),
        term: simplifyNaturalLanguageTerm(s.term),
        operator: s.operator,
      }))
      .filter(({ type, term }) => {
        const key = `${type}::${term.toLowerCase()}`;
        if (seen.has(key)) {
          return false;
        }
        seen.add(key);
        return true;
      });
    const params = [
      ...rows.map((r) => `lookfor%5B%5D=${enc(r.term)}`),
      ...rows.map((r) => `type%5B%5D=${r.type}`),
      ...rows.slice(0, -1).map((r) => `bool%5B%5D=${r.operator}`),
    ];
    return `${base}&${params.join('&')}`;
  },

  bibliocommons: (target, { segments }) => {
    const base = `${target.baseUrl!.replace(/\/+$/, '')}/v2/search?searchType=bl&suppress=true`;
    const maxLength = target.maxUrlLength ?? 900;
    let query = '';
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      const join = i > 0 ? `+${segments[i - 1].operator}%20` : '';
      const part = `${join}${mapField('bibliocommons', s.field)}%3A(${enc(s.term)})`;
      if (`${base}&query=(${query}${part}+AND)`.length > maxLength) {
        break;
      }
      query += part;
    }
    return `${base}&query=(${query})`;
  },

  primo: (target, { rawQueries, mode }) => {
    const queries = rawQueries.map((q) => `query=${enc(q)}`).join('&');
    return `${target.baseUrl}&mode=${enc(mode)}&${queries}`;
  },

  vufind: (target, { segments }) => {
    const base = target.baseUrl!;
    if (segments.length === 1) {
      const [s] = segments;
      return `${base}?type=${mapField('vufind', s.field)}&lookfor=${enc(s.term)}`;
    }
    let url = `${base}?join=AND`;
    segments.forEach((s, i) => {
      url += `&lookfor${i}[]=${enc(s.term)}&type${i}[]=${mapField('vufind', s.field)}`;
      if (i < segments.length - 1) {
        url += `&bool${i}[]=${s.operator}`;
      }
    });
    return url;
  },

  internetArchive: (target, { segments }) => {
    let query = booleanString(segments);
    if (target.publicDomainOnly ?? true) {
      const cutoffYear = new Date().getFullYear() - 96;
      query = `(${query}) AND date:[0001-01-01 TO ${cutoffYear}-12-31]`;
    }
    return `${target.baseUrl}?query=${enc(query)}&tab=texts`;
  },

  worldcat: (target, { segments }) => {
    const kept = limitByWordCount(segments, target.maxWords ?? 40);
    return (
      target.baseUrl! +
      kept
        .map((s, i) => {
          const join = i > 0 ? `%20${kept[i - 1].operator}%20%20` : '';
          const term = s.field === 'ocolc' ? s.term.replace(/^\(OCoLC\)/i, '') : s.term;
          return `${join}${mapField('worldcat', s.field)}:${enc(term)}`;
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
