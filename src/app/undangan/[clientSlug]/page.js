import { permanentRedirect } from "next/navigation";

export default async function LegacyUndanganRedirect({ params, searchParams }) {
  const { clientSlug } = await params;
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(sp || {})) {
    if (Array.isArray(v)) v.forEach((item) => qs.append(k, item));
    else if (v != null) qs.set(k, String(v));
  }
  const query = qs.toString();
  permanentRedirect(`/invite-wedding/${encodeURIComponent(clientSlug)}${query ? `?${query}` : ""}`);
}
