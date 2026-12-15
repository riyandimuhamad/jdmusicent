#!/usr/bin/env node
/**
 * Mengembalikan data dari file backup (jd-backup-*.json.gz) ke Supabase.
 *
 *   node scripts/restore-backup.mjs jd-backup-2026-12-15-0217.json.gz            # hanya pratinjau
 *   node scripts/restore-backup.mjs jd-backup-2026-12-15-0217.json.gz --apply    # tulis ke database
 *
 * Butuh SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di environment (mis. dari .env.local).
 * Baris di-upsert menurut primary key: data yang ada di backup ditimpa ke keadaan backup,
 * baris yang tidak ada di backup TIDAK dihapus. Uji dulu di project Supabase cadangan.
 */
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createClient } from "@supabase/supabase-js";

const [file, flag] = process.argv.slice(2);
if (!file) {
  console.error("Pakai: node scripts/restore-backup.mjs <file.json.gz> [--apply]");
  process.exit(1);
}
const data = JSON.parse(gunzipSync(readFileSync(file)).toString("utf8"));
if (data.app !== "jdmusicent" || !data.tables) {
  console.error("File ini bukan backup JD Music.");
  process.exit(1);
}

// Urutan penting: bookings sebelum payments (foreign key).
const ORDER = [
  ["settings", "id"],
  ["admins", "username"],
  ["clients", "id"],
  ["guests", "id"],
  ["bookings", "id"],
  ["payments", "id"],
];

console.log(`Backup ${data.createdAt} (${data.trigger})`);
for (const [t] of ORDER) console.log(`  ${t.padEnd(10)} ${String(data.tables[t]?.length ?? 0).padStart(6)} baris`);

if (flag !== "--apply") {
  console.log("\nPratinjau saja. Tambahkan --apply untuk menulis ke database.");
  process.exit(0);
}

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi.");
  process.exit(1);
}
const sb = createClient(url, key, { auth: { persistSession: false } });

for (const [table, pk] of ORDER) {
  const rows = data.tables[table] || [];
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await sb.from(table).upsert(rows.slice(i, i + 500), { onConflict: pk });
    if (error) {
      console.error(`Gagal di tabel ${table}: ${error.message}`);
      process.exit(1);
    }
  }
  console.log(`✓ ${table}`);
}
console.log("Selesai.");
