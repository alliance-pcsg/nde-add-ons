import type { QuerySegment } from './external-search-menu.types';

// Primo search fields recognised as the first element of an advanced-format query.
const PRIMO_FIELDS = [
  'any',
  'title',
  'creator',
  'ftext',
  'holding_call_number',
  'isbn',
  'issn',
  'lds02',
  'lds03',
  'lds63',
  'ocolc',
  'sub',
];

const OPERATORS = ['AND', 'OR', 'NOT'] as const;

export interface PrimoSearchState {
  /** False on browse searches or when there is no query; the menu should be hidden. */
  hasQuery: boolean;
  segments: QuerySegment[];
  /** Raw `query` values from the URL, used to pass the search through to another Primo. */
  rawQueries: string[];
  mode: string;
  isNaturalLanguageSearch: boolean;
}

export function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Reads the current search from the Primo NDE page URL. */
export function readPrimoSearch(search: string = window.location.search): PrimoSearchState {
  const params = new URLSearchParams(search);
  const rawQueries = params.getAll('query').filter((q) => q.trim() !== '');
  const state: PrimoSearchState = {
    hasQuery: false,
    segments: [],
    rawQueries,
    mode: params.get('mode') || 'simple',
    isNaturalLanguageSearch:
      params.get('isNLS') === 'true' || params.get('isRAsearch') === 'true',
  };

  if (params.get('fn') === 'BrowseSearch' || rawQueries.length === 0) {
    return state;
  }

  // Advanced searches may arrive as one `;`-delimited value or as repeated `query` params.
  const rawSegments = rawQueries.flatMap((q) =>
    isAdvancedQueryFormat(q)
      ? q.split(';').filter((s) => s.trim() !== '')
      : [`any,contains,${safeDecodeURIComponent(q.trim())}`],
  );

  state.segments = parseSegments(rawSegments);
  state.hasQuery = state.segments.length > 0;
  return state;
}

export function isAdvancedQueryFormat(query: string): boolean {
  if (query.includes(';')) {
    return true;
  }
  const parts = query.split(',');
  return parts.length >= 3 && PRIMO_FIELDS.includes(parts[0].trim().toLowerCase());
}

/** Splits `field,precision,term[,OPERATOR]` segments. Commas inside the term are preserved. */
export function parseSegments(rawSegments: string[]): QuerySegment[] {
  const segments: QuerySegment[] = [];
  for (const raw of rawSegments) {
    const parts = raw.split(',');
    if (parts.length < 3) {
      continue;
    }
    const field = parts[0].trim();
    let termParts = parts.slice(2);
    let operator: QuerySegment['operator'] = 'AND';
    const last = termParts[termParts.length - 1]?.trim().toUpperCase();
    if ((OPERATORS as readonly string[]).includes(last)) {
      operator = last as QuerySegment['operator'];
      termParts = termParts.slice(0, -1);
    }
    const term = safeDecodeURIComponent(termParts.join(',').trim());
    if (term.length > 0) {
      segments.push({ field, operator, term });
    }
  }
  return segments;
}
