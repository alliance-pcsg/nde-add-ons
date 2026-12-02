# External Search Menu NDE Add-on

## Details

- Name: `orca-external-search-menu`
- URL: `https://alliance-pcsg.github.io/nde-add-ons/orca-external-search-menu/`
- Configuration JSON Template: [orca-external-search-menu.json](./orca-external-search-menu.json)
- Placement: `nde-search-bar-filters-before`
- Component Folder: [`src/app/orca-external-search-menu`](../../app/orca-external-search-menu)
- Component Selector: `orca-external-search-menu`

## Description

Reverse-engineered from the "External Search" component in Western Theological Seminary's Primo NDE customization.

On the search results page, this add-on adds an **External Search** button in front of the quick filters under the search bar. Clicking it opens a menu of links that run the current search in other catalogs and databases. Each link opens in a new tab.

- Both simple and advanced searches are supported. Each Primo field (title, author, subject, ISBN, and so on) is mapped to the matching field on the external site, and AND/OR/NOT operators are kept.
- The button is hidden on browse searches and when there is no query.
- By default, the HathiTrust link is hidden for natural-language and Research Assistant searches. You can change this for any target with `hideOnNaturalLanguageSearch`.
- The links are rebuilt after each new search.

Unlike [`orca-external-search`](../orca-external-search/README.md), which adds WorldCat and Google Scholar links to the side filter panel, this add-on uses a single dropdown menu. You can configure which targets it lists.

## Configuration

Primo requires a configuration file for every add-on. To use the defaults (Google Scholar, HathiTrust, Internet Archive, WorldCat), upload a file containing an empty JSON object: `{}`.

### Top-level options

| Option            | Type    | Default        | Description                                                                 |
| ----------------- | ------- | -------------- | --------------------------------------------------------------------------- |
| `targets`         | array   | (four targets) | The links listed in the menu, in display order. See below.                  |
| `showButtonLabel` | boolean | `false`        | Show "External Search" text next to the icon. When `false`, only screen readers announce the text, and a tooltip appears on hover. |

### Target options

| Option                        | Applies to        | Description |
| ----------------------------- | ----------------- | ----------- |
| `type`                        | all (required)    | The URL builder to use: `ebsco`, `keyword`, `hathitrust`, `bibliocommons`, `primo`, `vufind`, `internetArchive`, or `worldcat`. |
| `label`                       | all (required)    | Text shown in the menu. |
| `baseUrl`                     | all               | Required for `ebsco`, `keyword`, `bibliocommons`, `primo`, and `vufind`. Optional for the other types, which have defaults. See the table below for what each type expects. |
| `icon`                        | all               | Name of a built-in icon: `ebscohost`, `gscholar`, `hathitrust`, `internetarchive`, `worldcat`, `yodalpha`, `hopec`, `hwpep`, `herrick_district_library`. If you leave it out, the add-on uses the icon for the target type or a generic search icon. |
| `iconPath`                    | all               | Custom SVG path data for a 24×24 viewBox. Overrides `icon`. |
| `translationKey`              | all               | Code in the NDE Custom Defined Labels table used to translate `label`. |
| `hideOnNaturalLanguageSearch` | all               | Hide this link for natural-language and Research Assistant searches. Default: `true` for `hathitrust` and `false` for all other types. |
| `fullTextOnly`                | `hathitrust`      | Limit results to full-text items. Default: `true`. |
| `publicDomainOnly`            | `internetArchive` | Limit results to texts published more than 96 years ago. Default: `true`. |
| `maxWords`                    | `worldcat`        | Maximum number of words sent to WorldCat. Default: `40`. |
| `maxUrlLength`                | `bibliocommons`   | Maximum URL length. Search segments past this length are dropped. Default: `900`. |

### What `baseUrl` should be

The search terms are appended to `baseUrl`, so each type expects a specific form:

| Type              | `baseUrl` example |
| ----------------- | ----------------- |
| `ebsco`           | Everything up to and including `bquery=`, with any proxy prefix: `https://login.example.idm.oclc.org/login?url=https://search.ebscohost.com/login.aspx?direct=true&db=lsdar&type=1&searchMode=And&site=ehost-live&scope=site&bquery=` |
| `keyword`         | Ends with the query parameter: `https://scholar.google.com/scholar?q=` |
| `hathitrust`      | Default: `https://catalog.hathitrust.org/Search/Home?adv=1` |
| `bibliocommons`   | The catalog root: `https://example.bibliocommons.com` |
| `primo`           | A full NDE search URL without `query` or `mode`: `https://example.primo.exlibrisgroup.com/nde/search?vid=01XXX_INST:NDE&tab=Everything&search_scope=MyInst_and_CI` |
| `vufind`          | The results page: `https://catalog.example.edu/Search/Results` |
| `internetArchive` | Default: `https://archive.org/search` |
| `worldcat`        | Ends with the query parameter. Default: `https://search.worldcat.org/search?q=`. For WorldCat Discovery: `https://example.on.worldcat.org/search?queryString=` |

### Example with more target types

```json
{
  "targets": [
    {
      "type": "ebsco",
      "label": "ATLA Religion Database",
      "icon": "ebscohost",
      "baseUrl": "https://login.example.idm.oclc.org/login?url=https://search.ebscohost.com/login.aspx?direct=true&db=lsdar&type=1&searchMode=And&site=ehost-live&scope=site&bquery="
    },
    { "type": "keyword", "label": "Google Scholar", "icon": "gscholar", "baseUrl": "https://scholar.google.com/scholar?q=" },
    { "type": "hathitrust", "label": "HathiTrust" },
    { "type": "bibliocommons", "label": "Public Library", "baseUrl": "https://example.bibliocommons.com" },
    {
      "type": "primo",
      "label": "Partner Library",
      "baseUrl": "https://example.primo.exlibrisgroup.com/nde/search?vid=01XXX_INST:NDE&tab=Everything&search_scope=MyInst_and_CI"
    },
    { "type": "vufind", "label": "Archive Catalog", "baseUrl": "https://catalog.example.edu/Search/Results" },
    { "type": "internetArchive", "label": "Internet Archive" },
    { "type": "worldcat", "label": "WorldCat", "baseUrl": "https://example.on.worldcat.org/search?queryString=" },
    { "type": "keyword", "label": "YodAlpha", "icon": "yodalpha", "baseUrl": "https://www.yodalpha.com/search?q=" }
  ]
}
```

## Customizing the text

To change the default text, add rows to the Primo VE **NDE Custom Defined Labels** code table:

| Code                            | Default                                            |
| ------------------------------- | -------------------------------------------------- |
| `ExternalSearchMenu.buttonLabel` | External Search                                    |
| `ExternalSearchMenu.tooltip`     | Run this search in other catalogs and databases    |

To translate the link labels, set a `translationKey` on a target and add a row with that code.
