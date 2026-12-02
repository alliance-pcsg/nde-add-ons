import type {
  ExternalSearchMenuModuleParameters,
  ExternalSearchTarget,
  ExternalSearchTargetType,
} from './external-search-menu.types';

/**
 * Primo NDE does not pass the add-on's JSON config through as typed values.
 * Scalars can arrive as strings ("false", "40"), and nested values can arrive
 * as stringified Java collections, e.g.
 *   "[{type=keyword, label=Google Scholar, baseUrl=https://...?q=}, {type=worldcat, ...}]"
 * This normalizes whatever Primo hands us into the typed config the component expects.
 */

export interface NormalizedExternalSearchMenuConfig {
  targets?: ExternalSearchTarget[];
  showButtonLabel?: boolean;
}

const TARGET_TYPES: readonly ExternalSearchTargetType[] = [
  'ebsco',
  'keyword',
  'hathitrust',
  'bibliocommons',
  'primo',
  'vufind',
  'internetArchive',
  'worldcat',
];

const STRING_KEYS = ['label', 'baseUrl', 'icon', 'iconPath', 'translationKey'] as const;
const BOOLEAN_KEYS = ['hideOnNaturalLanguageSearch', 'fullTextOnly', 'publicDomainOnly'] as const;
const NUMBER_KEYS = ['maxWords', 'maxUrlLength'] as const;

export function normalizeExternalSearchMenuConfig(
  raw: ExternalSearchMenuModuleParameters | Record<string, unknown> | null | undefined,
): NormalizedExternalSearchMenuConfig {
  const params = (raw ?? {}) as Record<string, unknown>;
  return {
    showButtonLabel: parseBoolean(params['showButtonLabel']),
    targets: parseTargets(params['targets']),
  };
}

export function parseBoolean(val: unknown): boolean | undefined {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const trimmed = val.trim().toLowerCase();
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
  }
  return undefined;
}

function parseNumber(val: unknown): number | undefined {
  if (typeof val === 'number') return Number.isFinite(val) ? val : undefined;
  if (typeof val === 'string' && val.trim() !== '') {
    const n = Number(val.trim());
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function parseString(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  return trimmed === '' || trimmed === 'null' ? undefined : trimmed;
}

/** Returns undefined when there are no usable targets, so the component falls back to its defaults. */
function parseTargets(val: unknown): ExternalSearchTarget[] | undefined {
  let entries: unknown[] | undefined;

  if (Array.isArray(val)) {
    entries = val;
  } else if (typeof val === 'string') {
    entries = parseJsonArray(val) ?? parseJavaListOfMaps(val);
  }

  if (!entries) return undefined;

  const targets = entries
    .map((entry) => (typeof entry === 'string' ? parseJavaMap(entry) : entry))
    .map(toTarget)
    .filter((t): t is ExternalSearchTarget => t !== undefined);

  return targets.length > 0 ? targets : undefined;
}

function parseJsonArray(val: string): unknown[] | undefined {
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/** "[{a=1, b=2}, {a=3}]" -> [{a: '1', b: '2'}, {a: '3'}] */
function parseJavaListOfMaps(val: string): Record<string, string>[] | undefined {
  const maps = val.match(/\{[^{}]*\}/g);
  return maps ? maps.map(parseJavaMap) : undefined;
}

/**
 * "{type=keyword, baseUrl=https://x.org/s?q=}" -> {type: 'keyword', baseUrl: 'https://x.org/s?q='}
 * Entries are split only on a comma followed by "key=", and each entry on its first "=",
 * so URLs containing "=" or "," survive intact.
 */
function parseJavaMap(val: string): Record<string, string> {
  const body = val.trim().replace(/^\{/, '').replace(/\}$/, '');
  const result: Record<string, string> = {};
  for (const entry of body.split(/,\s*(?=[A-Za-z_]\w*=)/)) {
    const eq = entry.indexOf('=');
    if (eq <= 0) continue;
    result[entry.slice(0, eq).trim()] = entry.slice(eq + 1).trim();
  }
  return result;
}

function toTarget(entry: unknown): ExternalSearchTarget | undefined {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return undefined;
  const obj = entry as Record<string, unknown>;

  const type = parseString(obj['type']) as ExternalSearchTargetType | undefined;
  const label = parseString(obj['label']);
  if (!type || !TARGET_TYPES.includes(type) || !label) return undefined;

  const target: ExternalSearchTarget = { type, label };
  for (const key of STRING_KEYS) {
    const v = parseString(obj[key]);
    if (v !== undefined) target[key] = v;
  }
  for (const key of BOOLEAN_KEYS) {
    const v = parseBoolean(obj[key]);
    if (v !== undefined) target[key] = v;
  }
  for (const key of NUMBER_KEYS) {
    const v = parseNumber(obj[key]);
    if (v !== undefined) target[key] = v;
  }
  return target;
}
