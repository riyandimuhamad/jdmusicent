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
      const { data } = await sb.from("settings").select("liveMusic, invitations").eq("id", 1).maybeSingle();
      return { liveMusic: data?.liveMusic || {}, invitations: data?.invitations || {} };
    },
    async updateSettings(s) {
      must(
        await sb
          .from("settings")
          .upsert({ id: 1, liveMusic: s.liveMusic, invitations: s.invitations, updated_at: new Date().toISOString() })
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
      settings: { liveMusic: {}, invitations: {} },
      clients: [],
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
      s.settings = { liveMusic: v.liveMusic || {}, invitations: v.invitations || {} };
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
