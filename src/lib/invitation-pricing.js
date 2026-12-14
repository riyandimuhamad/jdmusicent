import { themeTier } from "@/data/theme-designs";

/** Fallback list prices (before discount) per tier when settings are unavailable. */
const LIST_PRICE = { premium: 150000, eksklusif: 200000, luxury: 265000 };

// Bundled invitations are always this much cheaper than the standalone price.
const BUNDLE_SAVING = 10000;

const tierKey = (theme) => themeTier(theme).toLowerCase();

/** Price the client pays for the invitation on its own. */
export function standalonePrice(theme, settings) {
  const cfg = settings?.invitations?.[tierKey(theme)];
  if (cfg && Number(cfg.basePrice)) return Number(cfg.basePrice) - Number(cfg.discount || 0);
  return theme.priceStandalone;
}

/** Price before discount, shown struck through when it is higher. */
export function listPrice(theme, settings) {
  const cfg = settings?.invitations?.[tierKey(theme)];
  if (cfg && Number(cfg.basePrice)) return Number(cfg.basePrice);
  return LIST_PRICE[tierKey(theme)] || theme.priceStandalone;
}

export function discountPercent(theme, settings) {
  const list = listPrice(theme, settings);
  const now = standalonePrice(theme, settings);
  return list > now ? Math.round(((list - now) / list) * 100) : 0;
}

/** Bundled price when the invitation is ordered together with a live-music package. */
export function addonPrice(theme, settings) {
  return standalonePrice(theme, settings) - BUNDLE_SAVING;
}
