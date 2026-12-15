import { getPackage, isPackageId } from "@/data/invitation-packages";
import LIVE_PACKAGES from "@/data/live-music-packages.json";

/**
 * Invitation prices follow the package, never the theme.
 * Admin settings (settings.invitations[packageId] = { basePrice, discount }) override the defaults,
 * and settings.bundling controls the live-music + digital-invitation bundle rules.
 */

export const DEFAULT_BUNDLING = {
  enabled: true,
  bundleDiscount: 10000,
  bonusLivePackages: ["grand-band-prestige"],
  freeInvitationTier: "eksklusif",
};

/** Legacy constant kept for imports; dynamic reads should use normalizeBundling(settings). */
export const BONUS_INVITATION_PACKAGE = DEFAULT_BUNDLING.freeInvitationTier;

const VALID_LIVE_IDS = new Set(LIVE_PACKAGES.map((p) => p.id));

export function normalizeBundling(settings) {
  const raw = settings?.bundling && typeof settings.bundling === "object" ? settings.bundling : {};
  const enabled = typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_BUNDLING.enabled;
  const discNum = Math.round(Number(raw.bundleDiscount));
  const bundleDiscount =
    Number.isFinite(discNum) && discNum >= 0 && discNum <= 1_000_000 ? discNum : DEFAULT_BUNDLING.bundleDiscount;
  const bonusLivePackages = Array.isArray(raw.bonusLivePackages)
    ? [...new Set(raw.bonusLivePackages.filter((id) => VALID_LIVE_IDS.has(id)))]
    : DEFAULT_BUNDLING.bonusLivePackages;
  const freeInvitationTier = isPackageId(raw.freeInvitationTier)
    ? raw.freeInvitationTier
    : DEFAULT_BUNDLING.freeInvitationTier;

  return { enabled, bundleDiscount, bonusLivePackages, freeInvitationTier };
}

export function isBonusLivePackage(livePackageId, settings) {
  if (!livePackageId) return false;
  const b = normalizeBundling(settings);
  return b.enabled && b.bonusLivePackages.includes(livePackageId);
}

function cfg(packageId, settings) {
  const c = settings?.invitations?.[getPackage(packageId).id];
  return c && Number(c.basePrice) ? c : null;
}

/** Price the client pays for the invitation on its own. */
export function standalonePrice(packageId, settings) {
  const c = cfg(packageId, settings);
  if (c) return Math.max(0, Number(c.basePrice) - Number(c.discount || 0));
  return getPackage(packageId).price;
}

/** Price before discount, shown struck through when it is higher. */
export function listPrice(packageId, settings) {
  const c = cfg(packageId, settings);
  return c ? Number(c.basePrice) : getPackage(packageId).listPrice;
}

export function discountPercent(packageId, settings) {
  const list = listPrice(packageId, settings);
  const now = standalonePrice(packageId, settings);
  return list > now ? Math.round(((list - now) / list) * 100) : 0;
}

/** Bundled price when the invitation is ordered together with a live-music package. */
export function addonPrice(packageId, settings) {
  const b = normalizeBundling(settings);
  return Math.max(0, standalonePrice(packageId, settings) - (b.enabled ? b.bundleDiscount : 0));
}

/**
 * Price of the invitation inside a live-music booking. Bonus packages include
 * `freeInvitationTier` for free; choosing a higher tier only costs the difference.
 */
export function bundledInvitationPrice(packageId, settings, bonus) {
  const b = normalizeBundling(settings);
  const price = addonPrice(packageId, settings);
  if (!bonus) return price;
  return Math.max(0, price - addonPrice(b.freeInvitationTier, settings));
}

/** Lowest invitation price, for "mulai dari" labels. */
export function startingPrice(settings) {
  return standalonePrice("premium", settings);
}
