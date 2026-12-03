/** The URL builder used for a target. */
export type ExternalSearchTargetType =
  | 'googleScholar' // Google Scholar (plain boolean keyword string)
  | 'worldcat'; //     WorldCat Discovery / WorldCat.org

/** One entry in the External Search menu, as supplied in the add-on's JSON config. */
export interface ExternalSearchTarget {
  type: ExternalSearchTargetType;
  /** Text shown in the menu. */
  label: string;
  /** Base URL the search terms are appended to. Both types have a default. */
  baseUrl?: string;
  /** Name of a built-in icon (see icons.ts). Defaults to the icon for the target type. */
  icon?: string;
  /** Custom SVG path data (24x24 viewBox). Takes precedence over `icon`. */
  iconPath?: string;
  /** Optional NDE Custom Defined Labels code used to translate `label`. */
  translationKey?: string;
  /** Hide this link for natural-language / Research Assistant searches. */
  hideOnNaturalLanguageSearch?: boolean;
  /** worldcat: maximum number of words sent to WorldCat (default 40). */
  maxWords?: number;
}

export interface ExternalSearchMenuModuleParameters {
  targets?: ExternalSearchTarget[];
  /** Show the button text next to the icon. When false the text is screen-reader only. */
  showButtonLabel?: boolean;
}

/** A Primo query segment, e.g. `title,contains,angular,AND`. */
export interface QuerySegment {
  field: string;
  /** Boolean operator joining this segment to the next one. */
  operator: 'AND' | 'OR' | 'NOT';
  term: string;
}

/** A fully built menu entry. */
export interface ExternalSearchLink {
  label: string;
  translationKey?: string;
  url: string;
  iconPath: string;
}
