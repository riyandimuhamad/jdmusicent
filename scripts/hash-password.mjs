// Membuat hash kata sandi admin (format sama dengan src/server/password.js) untuk dimasukkan ke tabel admins.
// Pakai: node scripts/hash-password.mjs
// Kata sandi tidak ditampilkan saat diketik dan tidak masuk riwayat terminal.
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { createInterface } from "node:readline";

const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
let muted = false;
rl._writeToOutput = (s) => { if (!muted) process.stdout.write(s); };
const lines = rl[Symbol.asyncIterator]();
async function ask(q) {
  process.stdout.write(q);
  muted = true;
  const { value } = await lines.next();
  muted = false;
  process.stdout.write("\n");
  return value ?? "";
}

const pw = await ask("Kata sandi baru (min. 8 karakter): ");
const again = await ask("Ulangi: ");
rl.close();
if (pw.length < 8) { console.error("Terlalu pendek."); process.exit(1); }
if (again !== pw) { console.error("Tidak sama."); process.exit(1); }
const salt = randomBytes(16);
const hash = await promisify(scrypt)(pw, salt, 64);
console.log(`\nscrypt$${salt.toString("base64")}$${hash.toString("base64")}`);
