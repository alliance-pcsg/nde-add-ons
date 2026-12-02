import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Inject,
  Input,
  NgZone,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';
import { SHELL_ROUTER } from '../injection-tokens';
import type {
  ExternalSearchLink,
  ExternalSearchMenuModuleParameters,
  ExternalSearchTarget,
  ExternalSearchTargetType,
} from './external-search-menu.types';
import { normalizeExternalSearchMenuConfig } from './external-search-menu-config.util';
import { FALLBACK_ICON_PATH, ICONS, TRIGGER_ICON_PATH } from './icons';
import { readPrimoSearch } from './primo-query.util';
import { buildTargetUrl } from './url-builders';

const BUTTON_LABEL_KEY = 'ExternalSearchMenu.buttonLabel';
const TOOLTIP_KEY = 'ExternalSearchMenu.tooltip';
const NEW_TAB_KEY = 'nde.aria.opensInaNewTab';

const DEFAULT_BUTTON_LABEL = 'External Search';
const DEFAULT_TOOLTIP = 'Run this search in other catalogs and databases';
const DEFAULT_NEW_TAB = '(Opens in a new tab)';

/** Used when the institution's config doesn't supply a `targets` list. */
const DEFAULT_TARGETS: ExternalSearchTarget[] = [
  { type: 'keyword', label: 'Google Scholar', baseUrl: 'https://scholar.google.com/scholar?q=' },
  { type: 'hathitrust', label: 'HathiTrust' },
  { type: 'internetArchive', label: 'Internet Archive' },
  { type: 'worldcat', label: 'WorldCat' },
];

const DEFAULT_ICONS: Partial<Record<ExternalSearchTargetType, string>> = {
  ebsco: 'ebscohost',
  hathitrust: 'hathitrust',
  internetArchive: 'internetarchive',
  worldcat: 'worldcat',
};

@Component({
  selector: 'orca-external-search-menu',
  standalone: true,
  imports: [MatButtonModule, MatMenuModule, MatTooltipModule],
  templateUrl: './orca-external-search-menu.component.html',
  styleUrl: './orca-external-search-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrcaExternalSearchMenuComponent implements OnInit {
  // Injected by the Primo NDE host; not needed by this add-on.
  @Input() hostComponent!: unknown;

  private readonly translate = inject(TranslateService);
  private readonly shellRouter = inject(SHELL_ROUTER, { optional: true });
  private readonly zone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  private readonly targets: ExternalSearchTarget[];
  readonly showButtonLabel: boolean;
  readonly triggerIconPath = TRIGGER_ICON_PATH;

  readonly links = signal<ExternalSearchLink[]>([]);

  constructor(
    @Inject('MODULE_PARAMETERS') moduleParameters: ExternalSearchMenuModuleParameters | null,
  ) {
    // Primo can pass config values as strings or stringified Java collections; normalize first.
    const config = normalizeExternalSearchMenuConfig(moduleParameters);
    this.targets = config.targets ?? DEFAULT_TARGETS;
    this.showButtonLabel = config.showButtonLabel ?? false;
  }

  ngOnInit(): void {
    this.refresh();
    // NDE is a single-page app: when this element survives a new search, rebuild the links.
    this.shellRouter?.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.zone.run(() => this.refresh()));
  }

  refresh(): void {
    const search = readPrimoSearch();
    if (!search.hasQuery) {
      this.links.set([]);
      return;
    }
    const links: ExternalSearchLink[] = [];
    for (const target of this.targets) {
      const hideOnNls = target.hideOnNaturalLanguageSearch ?? target.type === 'hathitrust';
      if (search.isNaturalLanguageSearch && hideOnNls) {
        continue;
      }
      const url = buildTargetUrl(target, search);
      if (url) {
        links.push({
          label: target.label,
          translationKey: target.translationKey,
          url,
          iconPath: this.iconFor(target),
        });
      }
    }
    this.links.set(links);
  }

  /** Translates a key, falling back to the default text when no label is defined. */
  t(key: string | undefined, fallback: string): string {
    if (!key) {
      return fallback;
    }
    const value = this.translate.instant(key);
    return typeof value === 'string' && value !== key && value.trim() !== '' ? value : fallback;
  }

  get buttonLabel(): string {
    return this.t(BUTTON_LABEL_KEY, DEFAULT_BUTTON_LABEL);
  }

  get tooltip(): string {
    return this.t(TOOLTIP_KEY, DEFAULT_TOOLTIP);
  }

  get opensInNewTab(): string {
    return this.t(NEW_TAB_KEY, DEFAULT_NEW_TAB);
  }

  private iconFor(target: ExternalSearchTarget): string {
    if (target.iconPath) {
      return target.iconPath;
    }
    const name = target.icon ?? DEFAULT_ICONS[target.type];
    if (!name && target.baseUrl?.includes('scholar.google.')) {
      return ICONS['gscholar'];
    }
    return (name && ICONS[name]) || FALLBACK_ICON_PATH;
  }
}
