import { AddonRuntimeProfile } from './addon-profile.types';
import { orcaDisplayMmsidProfile } from './orca-display-mmsid';
import { orcaEnlargeCoverProfile } from './orca-enlarge-cover';
import { orcaExternalSearchProfile } from './orca-external-search';
import { orcaExternalSearchMenuProfile } from './orca-external-search-menu';
import { orcaHathiTrustProfile } from './orca-hathi-trust';
import { orcaPinIconProfile } from './orca-pin-icon';
import { orcaTestBannerProfile } from './orca-test-banner';
import { orcaTopBannerProfile } from './orca-top-banner';

const addonProfiles: Record<string, AddonRuntimeProfile> = {
  'orca-display-mmsid': orcaDisplayMmsidProfile,
  'orca-enlarge-cover': orcaEnlargeCoverProfile,
  'orca-external-search': orcaExternalSearchProfile,
  'orca-external-search-menu': orcaExternalSearchMenuProfile,
  'orca-hathi-trust': orcaHathiTrustProfile,
  'orca-pin-icon': orcaPinIconProfile,
  'orca-test-banner': orcaTestBannerProfile,
  'orca-top-banner': orcaTopBannerProfile
};

export function resolveAddonRuntimeProfile(addonKey: string): AddonRuntimeProfile {
  const profile = addonProfiles[addonKey];

  if (!profile) {
    throw new Error(`Unknown add-on runtime profile "${addonKey}".`);
  }

  return profile;
}
