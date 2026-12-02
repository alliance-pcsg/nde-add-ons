import { AddonRuntimeProfile } from '../addon-profile.types';
import { OrcaExternalSearchMenuComponent } from '../../app/orca-external-search-menu/orca-external-search-menu.component';

export const orcaExternalSearchMenuProfile: AddonRuntimeProfile = {
  key: 'orca-external-search-menu',
  buildName: 'orca-external-search-menu',
  selectorComponentMap: new Map<string, any>([
    ['nde-search-bar-filters-before', OrcaExternalSearchMenuComponent]
  ])
};
