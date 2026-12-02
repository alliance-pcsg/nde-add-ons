/**
 * The URL builder used for a target. Each type knows how to translate
 * Primo's query segments into that platform's search syntax.
 */
export type ExternalSearchTargetType =
  | 'ebsco' //           EBSCOhost (bquery syntax, e.g. ATLA)
  | 'keyword' //         Any site taking a plain boolean keyword string (Google Scholar, YodAlpha, ...)
  | 'hathitrust' //      HathiTrust full-text catalog (advanced search)
  | 'bibliocommons' //   BiblioCommons public library catalogs
  | 'primo' //           Another Primo NDE instance (passes the query through unchanged)
  | 'vufind' //          VuFind catalogs
  | 'internetArchive' // Internet Archive texts
  | 'worldcat'; //       WorldCat Discovery / WorldCat.org

/** One entry in the External Search menu, as supplied in the add-on's JSON config. */
export interface ExternalSearchTarget {
  type: ExternalSearchTargetType;
  /** Text shown in the menu. */
  label: string;
  /**
   * Base URL. Required for `ebsco`, `keyword`, `bibliocommons`, `primo` and `vufind`.
   * Optional for `hathitrust`, `internetArchive` and `worldcat`, which have defaults.
   */
  baseUrl?: string;
  /** Name of a built-in icon (see icons.ts). Defaults to the icon for the target type. */
  icon?: string;
  /** Custom SVG path data (24x24 viewBox). Takes precedence over `icon`. */
  iconPath?: string;
  /** Optional NDE Custom Defined Labels code used to translate `label`. */
  translationKey?: string;
  /** Hide this link for natural-language / Research Assistant searches. */
  hideOnNaturalLanguageSearch?: boolean;
  /** hathitrust: limit results to full-text items (default true). */
  fullTextOnly?: boolean;
  /** internetArchive: limit to works published more than 96 years ago (default true). */
  publicDomainOnly?: boolean;
  /** worldcat: maximum number of words sent to WorldCat (default 40). */
  maxWords?: number;
  /** bibliocommons: maximum URL length before later segments are dropped (default 900). */
  maxUrlLength?: number;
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
