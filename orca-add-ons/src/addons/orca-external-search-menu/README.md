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

On the search results page, this add-on adds an **External Search** button in front of the quick filters under the search bar. Clicking it opens a menu of links that run the current search in Google Scholar and WorldCat. Each link opens in a new tab.

- Both simple and advanced searches are supported, and AND/OR/NOT operators are kept.
- For WorldCat, each Primo field (title, author, subject, ISBN, OCLC number, and so on) is mapped to the matching WorldCat index. Google Scholar receives the search terms as plain keywords.
- The button is hidden on browse searches and when there is no query.
- The links are rebuilt after each new search.

Unlike [`orca-external-search`](../orca-external-search/README.md), which adds WorldCat and Google Scholar links to the side filter panel, this add-on uses a single dropdown menu.

## Configuration

Primo requires a configuration file for every add-on. To use the defaults (Google Scholar and WorldCat), upload a file containing an empty JSON object: `{}`.

### Top-level options

| Option            | Type    | Default       | Description                                                                 |
| ----------------- | ------- | ------------- | --------------------------------------------------------------------------- |
| `targets`         | array   | (both targets) | The links listed in the menu, in display order. See below.                 |
| `showButtonLabel` | boolean | `false`       | Show "External Search" text next to the icon. When `false`, only screen readers announce the text, and a tooltip appears on hover. |

### Target options

| Option                        | Applies to     | Description |
| ----------------------------- | -------------- | ----------- |
| `type`                        | all (required) | `googleScholar` or `worldcat`. |
| `label`                       | all (required) | Text shown in the menu. |
| `baseUrl`                     | all            | The URL the search terms are appended to, ending with the query parameter. Defaults: `https://scholar.google.com/scholar?q=` and `https://search.worldcat.org/search?q=`. For WorldCat Discovery, use your institution's URL, for example `https://example.on.worldcat.org/search?queryString=`. |
| `icon`                        | all            | Name of a built-in icon: `gscholar` or `worldcat`. Defaults to the icon for the target type. |
| `iconPath`                    | all            | Custom SVG path data for a 24×24 viewBox. Overrides `icon`. |
| `translationKey`              | all            | Code in the NDE Custom Defined Labels table used to translate `label`. |
| `hideOnNaturalLanguageSearch` | all            | Hide this link for natural-language and Research Assistant searches. Default: `false`. |
| `maxWords`                    | `worldcat`     | Maximum number of words sent to WorldCat. Default: `40`. |

### Example

```json
{
  "showButtonLabel": true,
  "targets": [
    { "type": "worldcat", "label": "UW WorldCat", "baseUrl": "https://example.on.worldcat.org/search?queryString=" },
    { "type": "googleScholar", "label": "Google Scholar" }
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
