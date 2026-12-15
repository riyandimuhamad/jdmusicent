import { getPackage } from "@/data/invitation-packages";

/**
 * Invitation prices follow the package, never the theme.
 * Admin settings (settings.invitations[packageId] = { basePrice, discount }) override the defaults.
 */

// Bundled invitations are always this much cheaper than the standalone price.
const BUNDLE_SAVING = 10000;

/** Package included for free with live-music packages that carry the invitation bonus. */
export const BONUS_INVITATION_PACKAGE = "eksklusif";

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
  return Math.max(0, standalonePrice(packageId, settings) - BUNDLE_SAVING);
}

/**
 * Price of the invitation inside a live-music booking. Bonus packages include
 * Eksklusif for free; choosing Luxury only costs the difference.
 */
export function bundledInvitationPrice(packageId, settings, bonus) {
  const price = addonPrice(packageId, settings);
  if (!bonus) return price;
  return Math.max(0, price - addonPrice(BONUS_INVITATION_PACKAGE, settings));
}

/** Lowest invitation price, for "mulai dari" labels. */
export function startingPrice(settings) {
  return standalonePrice("premium", settings);
}
