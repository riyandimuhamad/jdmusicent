import "server-only";
import { createClient } from "@supabase/supabase-js";
import { randomInt, randomUUID } from "node:crypto";

/**
 * All data access goes through here, on the server only.
 *
 * Production uses Supabase with the service role key (never sent to the browser).
 * `next dev` without Supabase credentials falls back to an in-memory store so the
 * site, admin and portal can still be exercised locally.
 */

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = "galleries";

export class DbUnavailableError extends Error {}

export function newPin() {
  return String(randomInt(100000, 1000000));
}

/* ------------------------------------------------------------- Supabase */

function supabaseBackend() {
  const sb = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const must = ({ data, error }) => {
    if (error) throw error;
    return data;
  };
  return {
    kind: "supabase",
    async getSettings() {
      // `payment`, `bundling`, and `content` come from later migrations; read them separately so older databases keep working.
      const { data } = await sb.from("settings").select("liveMusic, invitations").eq("id", 1).maybeSingle();
      const pay = await sb.from("settings").select("payment").eq("id", 1).maybeSingle();
      const ext = await sb.from("settings").select("bundling, content").eq("id", 1).maybeSingle();
      const liveRaw = { ...(data?.liveMusic || {}) };
      const invRaw = { ...(data?.invitations || {}) };
      const fallbackContent = liveRaw._siteContent;
      const fallbackBundling = invRaw._bundling;
      delete liveRaw._siteContent;
      delete invRaw._bundling;
      return {
        liveMusic: liveRaw,
        invitations: invRaw,
        payment: pay.data?.payment || {},
        bundling: ext.data?.bundling || fallbackBundling || {},
        content: ext.data?.content || fallbackContent || {},
      };
    },
    async updateSettings(s) {
      const payload = {
        id: 1,
        liveMusic: s.liveMusic,
        invitations: s.invitations,
        ...(s.payment ? { payment: s.payment } : {}),
        ...(s.bundling ? { bundling: s.bundling } : {}),
        ...(s.content ? { content: s.content } : {}),
        updated_at: new Date().toISOString(),
      };
      const first = await sb.from("settings").upsert(payload);
      if (!first.error) return;
      // Fallback when `bundling` / `content` columns have not been migrated in Supabase yet.
      const fallbackLive = s.content ? { ...(s.liveMusic || {}), _siteContent: s.content } : s.liveMusic;
      const fallbackInv = s.bundling ? { ...(s.invitations || {}), _bundling: s.bundling } : s.invitations;
      must(
        await sb.from("settings").upsert({
          id: 1,
          liveMusic: fallbackLive,
          invitations: fallbackInv,
          ...(s.payment ? { payment: s.payment } : {}),
          updated_at: new Date().toISOString(),
        })
      );
    },
    async getClient(id) {
      return must(await sb.from("clients").select("*").eq("id", id).maybeSingle());
    },
    async listClients() {
      return must(await sb.from("clients").select("*").order("created_at", { ascending: false })) || [];
    },
    async insertClient(row) {
      return must(await sb.from("clients").insert([row]).select().single());
    },
    async updateClient(id, patch) {
      must(await sb.from("clients").update(patch).eq("id", id));
    },
    async deleteClient(id) {
      must(await sb.from("clients").delete().eq("id", id));
    },
    async listGuests(clientId) {
      let q = sb.from("guests").select("*").order("created_at", { ascending: false });
      if (clientId) q = q.eq("client_id", clientId);
      return must(await q) || [];
    },
    async insertGuest(row) {
      return must(await sb.from("guests").insert([row]).select().single());
    },
    async deleteGuest(id) {
      must(await sb.from("guests").delete().eq("id", id));
    },
    async listBookings(limit) {
      let q = sb.from("bookings").select("*").order("created_at", { ascending: false });
      if (limit) q = q.limit(limit);
      return must(await q) || [];
    },
    async insertBooking(row) {
      return must(await sb.from("bookings").insert([row]).select().single());
    },
    async updateBooking(id, patch) {
      must(await sb.from("bookings").update(patch).eq("id", id));
    },
    async deleteBooking(id) {
      must(await sb.from("bookings").delete().eq("id", id));
    },
    async getBooking(id) {
      return must(await sb.from("bookings").select("*").eq("id", id).maybeSingle());
    },
    async listPayments(bookingId) {
      let q = sb.from("payments").select("*").order("created_at", { ascending: true });
      if (bookingId) q = q.eq("bookingId", bookingId);
      return must(await q) || [];
    },
    async getPayment(id) {
      return must(await sb.from("payments").select("*").eq("id", id).maybeSingle());
    },
    async findPaymentByOrderId(orderId) {
      return must(await sb.from("payments").select("*").eq("orderId", orderId).maybeSingle());
    },
    async insertPayment(row) {
      return must(await sb.from("payments").insert([row]).select().single());
    },
    async updatePayment(id, patch) {
      must(await sb.from("payments").update(patch).eq("id", id));
    },
    async deletePayment(id) {
      must(await sb.from("payments").delete().eq("id", id));
    },
    async insertEvent(row) {
      must(await sb.from("events").insert([row]));
    },
    async listEvents(sinceIso, limit = 100000) {
      return (
        must(
          await sb
            .from("events")
            .select("created_at, event, path, ref, device, clientId, visitor")
            .gte("created_at", sinceIso)
            .order("created_at", { ascending: true })
            .limit(limit)
        ) || []
      );
    },
    async pruneEvents(beforeIso) {
      must(await sb.from("events").delete().lt("created_at", beforeIso));
    },
    /** Resolves to true when this error is new (or came back after being marked resolved). */
    async logError(e) {
      return must(
        await sb.rpc("log_error", {
          p_fingerprint: e.fingerprint,
          p_source: e.source,
          p_message: e.message,
          p_path: e.path || null,
          p_stack: e.stack || null,
          p_digest: e.digest || null,
        })
      );
    },
    async listErrors() {
      return must(await sb.from("error_logs").select("*").order("last_seen", { ascending: false }).limit(200)) || [];
    },
    async updateError(id, patch) {
      must(await sb.from("error_logs").update(patch).eq("id", id));
    },
    async deleteResolvedErrors() {
      must(await sb.from("error_logs").delete().eq("resolved", true));
    },
    /** Every table, for backups. */
    async dumpAll() {
      const all = async (table) => {
        const rows = [];
        for (let from = 0; ; from += 1000) {
          const page = must(await sb.from(table).select("*").range(from, from + 999)) || [];
          rows.push(...page);
          if (page.length < 1000) return rows;
        }
      };
      const tables = ["settings", "clients", "guests", "bookings", "payments", "admins", "error_logs"];
      const out = {};
      for (const t of tables) out[t] = await all(t);
      return out;
    },
    async putPrivate(bucket, path, buffer, contentType) {
      must(await sb.storage.from(bucket).upload(path, buffer, { contentType, upsert: true }));
    },
    async listPrivate(bucket, prefix = "") {
      const rows = must(await sb.storage.from(bucket).list(prefix, { limit: 1000, sortBy: { column: "name", order: "desc" } })) || [];
      return rows.filter((r) => r.id).map((r) => ({ name: r.name, size: r.metadata?.size || 0, created_at: r.created_at }));
    },
    async signedUrl(bucket, path, seconds = 300) {
      return must(await sb.storage.from(bucket).createSignedUrl(path, seconds, { download: true })).signedUrl;
    },
    async removePrivate(bucket, paths) {
      if (paths.length) must(await sb.storage.from(bucket).remove(paths));
    },
    async findAdmin(username) {
      return must(await sb.from("admins").select("*").eq("username", username).maybeSingle());
    },
    async listAdmins() {
      return must(await sb.from("admins").select("*").order("created_at", { ascending: false })) || [];
    },
    async insertAdmin(row) {
      return must(await sb.from("admins").insert([row]).select().single());
    },
    async updateAdmin(username, patch) {
      must(await sb.from("admins").update(patch).eq("username", username));
    },
    async deleteAdmin(username) {
      must(await sb.from("admins").delete().eq("username", username));
    },
    async upload(path, buffer, contentType, bucket = BUCKET) {
      must(await sb.storage.from(bucket).upload(path, buffer, { contentType, upsert: false, cacheControl: "31536000" }));
      return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    },
  };
}

/* ------------------------------------------------------ In-memory (dev) */

export const DEV_FILES = "/api/dev-files/";

function memoryBackend() {
  const now = () => new Date().toISOString();
  const s =
    globalThis.__jdMemDb ||
    (globalThis.__jdMemDb = {
      settings: { liveMusic: {}, invitations: {}, payment: {} },
      clients: [],
      payments: [],
      events: [],
      errors: [],
      privateFiles: {},
      guests: [],
      bookings: [],
      admins: [
        {
          id: randomUUID(),
          username: process.env.DEV_ADMIN_USERNAME || "admin",
          // Plain text on purpose: the first login upgrades it to a hash, like legacy rows in Supabase.
          password: process.env.DEV_ADMIN_PASSWORD || "admin-lokal-123",
          name: "Admin Lokal",
          role: "superadmin",
          created_at: now(),
        },
      ],
      files: new Map(),
    });
  const byNewest = (a, b) => (a.created_at < b.created_at ? 1 : -1);
  const clone = (x) => (x == null ? x : structuredClone(x));
  return {
    kind: "memory",
    async getSettings() {
      return clone(s.settings);
    },
    async updateSettings(v) {
      s.settings = {
        liveMusic: v.liveMusic || s.settings.liveMusic || {},
        invitations: v.invitations || s.settings.invitations || {},
        payment: v.payment || s.settings.payment || {},
        bundling: v.bundling || s.settings.bundling || {},
        content: v.content || s.settings.content || {},
      };
    },
    async getClient(id) {
      return clone(s.clients.find((c) => c.id === id) || null);
    },
    async listClients() {
      return clone([...s.clients].sort(byNewest));
    },
    async insertClient(row) {
      if (s.clients.some((c) => c.id === row.id)) throw Object.assign(new Error("duplicate"), { code: "23505" });
      const r = { ...row, created_at: now() };
      s.clients.push(r);
      return clone(r);
    },
    async updateClient(id, patch) {
      const c = s.clients.find((x) => x.id === id);
      if (c) Object.assign(c, clone(patch));
    },
    async deleteClient(id) {
      s.clients = s.clients.filter((c) => c.id !== id);
    },
    async listGuests(clientId) {
      return clone(s.guests.filter((g) => !clientId || g.client_id === clientId).sort(byNewest));
    },
    async insertGuest(row) {
      const r = { id: randomUUID(), ...row, created_at: now() };
      s.guests.push(r);
      return clone(r);
    },
    async deleteGuest(id) {
      s.guests = s.guests.filter((g) => String(g.id) !== String(id));
    },
    async listBookings(limit) {
      const list = [...s.bookings].sort(byNewest);
      return clone(limit ? list.slice(0, limit) : list);
    },
    async insertBooking(row) {
      const r = { id: randomUUID(), ...row, created_at: now() };
      s.bookings.push(r);
      return clone(r);
    },
    async updateBooking(id, patch) {
      const b = s.bookings.find((x) => String(x.id) === String(id));
      if (b) Object.assign(b, patch);
    },
    async deleteBooking(id) {
      s.bookings = s.bookings.filter((b) => String(b.id) !== String(id));
      s.payments = s.payments.filter((p) => String(p.bookingId) !== String(id));
    },
    async getBooking(id) {
      return clone(s.bookings.find((b) => String(b.id) === String(id)) || null);
    },
    async listPayments(bookingId) {
      return clone(
        s.payments.filter((p) => !bookingId || String(p.bookingId) === String(bookingId)).sort((a, b) => (a.created_at > b.created_at ? 1 : -1))
      );
    },
    async getPayment(id) {
      return clone(s.payments.find((p) => p.id === id) || null);
    },
    async findPaymentByOrderId(orderId) {
      return clone(s.payments.find((p) => p.orderId === orderId) || null);
    },
    async insertPayment(row) {
      const r = { id: randomUUID(), status: "menunggu", note: "", ...row, created_at: now() };
      s.payments.push(r);
      return clone(r);
    },
    async updatePayment(id, patch) {
      const p = s.payments.find((x) => x.id === id);
      if (p) Object.assign(p, clone(patch));
    },
    async deletePayment(id) {
      s.payments = s.payments.filter((p) => p.id !== id);
    },
    async insertEvent(row) {
      s.events.push({ created_at: now(), ...row });
      if (s.events.length > 50000) s.events.splice(0, 10000);
    },
    async listEvents(sinceIso, limit = 100000) {
      return clone(s.events.filter((e) => e.created_at >= sinceIso).slice(-limit));
    },
    async pruneEvents(beforeIso) {
      s.events = s.events.filter((e) => e.created_at >= beforeIso);
    },
    async logError(e) {
      const found = s.errors.find((x) => x.fingerprint === e.fingerprint);
      if (found) {
        const reopened = found.resolved;
        Object.assign(found, { count: found.count + 1, last_seen: now(), path: e.path, resolved: false });
        return reopened;
      }
      s.errors.push({ id: s.errors.length + 1, count: 1, resolved: false, created_at: now(), last_seen: now(), ...e });
      return true;
    },
    async listErrors() {
      return clone([...s.errors].sort((a, b) => (a.last_seen < b.last_seen ? 1 : -1)).slice(0, 200));
    },
    async updateError(id, patch) {
      const x = s.errors.find((e) => String(e.id) === String(id));
      if (x) Object.assign(x, patch);
    },
    async deleteResolvedErrors() {
      s.errors = s.errors.filter((e) => !e.resolved);
    },
    async dumpAll() {
      return clone({
        settings: [{ id: 1, ...s.settings }],
        clients: s.clients,
        guests: s.guests,
        bookings: s.bookings,
        payments: s.payments,
        admins: s.admins,
        error_logs: s.errors,
      });
    },
    async putPrivate(bucket, path, buffer, contentType) {
      s.privateFiles[`${bucket}/${path}`] = { buffer: Buffer.from(buffer), contentType, created_at: now() };
    },
    async listPrivate(bucket) {
      return Object.entries(s.privateFiles)
        .filter(([k]) => k.startsWith(`${bucket}/`))
        .map(([k, v]) => ({ name: k.slice(bucket.length + 1), size: v.buffer.length, created_at: v.created_at }))
        .sort((a, b) => (a.name < b.name ? 1 : -1));
    },
    async signedUrl(bucket, path) {
      // Dev only: served by /api/dev-files, which refuses to answer in production.
      return `${DEV_FILES}__private/${bucket}/${path}`;
    },
    async removePrivate(bucket, paths) {
      for (const p of paths) delete s.privateFiles[`${bucket}/${p}`];
    },
    async findAdmin(username) {
      return clone(s.admins.find((a) => a.username === username) || null);
    },
    async listAdmins() {
      return clone([...s.admins].sort(byNewest));
    },
    async insertAdmin(row) {
      const r = { id: randomUUID(), ...row, created_at: now() };
      s.admins.push(r);
      return clone(r);
    },
    async updateAdmin(username, patch) {
      const a = s.admins.find((x) => x.username === username);
      if (a) Object.assign(a, patch);
    },
    async deleteAdmin(username) {
      s.admins = s.admins.filter((a) => a.username !== username);
    },
    async upload(path, buffer, contentType) {
      // Served by /api/dev-files, which only answers outside production.
      (s.files ||= {})[path] = { buffer: Buffer.from(buffer), contentType };
      return `${DEV_FILES}${path}`;
    },
    devFile(path) {
      if (path.startsWith("__private/")) return s.privateFiles[path.slice("__private/".length)] || null;
      return s.files?.[path] || null;
    },
  };
}

let backend;
export function db() {
  if (backend) return backend;
  if (url && serviceKey) {
    backend = supabaseBackend();
  } else if (process.env.NODE_ENV !== "production") {
    console.warn(
      "[jd] SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY belum diset: memakai database sementara di memori (hanya untuk next dev)."
    );
    backend = memoryBackend();
  } else {
    throw new DbUnavailableError("Database belum dikonfigurasi.");
  }
  return backend;
}
