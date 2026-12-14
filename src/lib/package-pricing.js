"use client";

import { useEffect, useState } from "react";
import packagesData from "@/data/packages.json";
import { api } from "@/lib/api";

/** Merge harga dinamis (settings.liveMusic) ke data paket statis. */
export function applyPackagePrices(settings) {
  return packagesData.map((pkg) => {
    const s = settings?.liveMusic?.[pkg.id];
    if (!s || typeof s.basePrice !== "number") return { ...pkg };
    return { ...pkg, price: s.basePrice - (s.discount || 0), originalPrice: s.basePrice };
  });
}

export function usePackages() {
  const [settings, setSettings] = useState(null);
  useEffect(() => {
    let alive = true;
    api
      .getSettings()
      .then((d) => alive && setSettings(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return applyPackagePrices(settings);
}
