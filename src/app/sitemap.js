import themesData from "@/data/themes.json";
import { SITE_URL } from "@/lib/site";

export default function sitemap() {
  const now = new Date();
  const coreRoutes = [
    { path: "", changeFrequency: "weekly", priority: 1.0 },
    { path: "/pricelist", changeFrequency: "weekly", priority: 0.9 },
    { path: "/undangan", changeFrequency: "weekly", priority: 0.9 },
    { path: "/booking", changeFrequency: "monthly", priority: 0.85 },
    { path: "/undangan/booking", changeFrequency: "monthly", priority: 0.8 },
    { path: "/privasi", changeFrequency: "yearly", priority: 0.3 },
  ].map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const demoRoutes = themesData.map((t) => ({
    url: `${SITE_URL}/demo/${t.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...coreRoutes, ...demoRoutes];
}
