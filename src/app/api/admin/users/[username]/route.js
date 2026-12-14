import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { hashPassword, MIN_PASSWORD } from "@/server/password";
import { required, ROLES } from "@/server/validate";

async function target(ctx) {
  const { username } = await ctx.params;
  const admin = await db().findAdmin(decodeURIComponent(username));
  if (!admin) throw new HttpError(404, "Admin tidak ditemukan.");
  return admin;
}

async function otherSuperadmins(username) {
  return (await db().listAdmins()).filter((a) => a.role === "superadmin" && a.username !== username).length;
}

export const PATCH = handler(async (request, ctx) => {
  const me = await requireAdmin(request, { superadmin: true });
  const admin = await target(ctx);
  const body = await readJson(request, 4000);
  const patch = {};

  if ("name" in body) patch.name = required(body.name, 80, "Nama wajib diisi.");
  if ("username" in body && body.username !== admin.username) {
    const username = required(body.username, 40, "Username wajib diisi.").toLowerCase();
    if (!/^[a-z0-9._-]{3,40}$/.test(username)) throw new HttpError(400, "Username 3–40 karakter: huruf, angka, titik, - atau _.");
    if (await db().findAdmin(username)) throw new HttpError(409, "Username baru sudah digunakan oleh admin lain.");
    if (admin.username === me.username) throw new HttpError(400, "Username akun sendiri tidak bisa diubah di sini.");
    patch.username = username;
  }
  if ("role" in body && body.role !== admin.role) {
    if (!ROLES.includes(body.role)) throw new HttpError(400, "Peran tidak dikenal.");
    if (admin.username === me.username) throw new HttpError(400, "Anda tidak bisa mengubah peran akun sendiri.");
    if (admin.role === "superadmin" && !(await otherSuperadmins(admin.username))) {
      throw new HttpError(400, "Harus ada minimal satu Super Admin.");
    }
    patch.role = body.role;
  }
  if (body.password) {
    if (typeof body.password !== "string" || body.password.length < MIN_PASSWORD) {
      throw new HttpError(400, `Password minimal ${MIN_PASSWORD} karakter.`);
    }
    patch.password = await hashPassword(body.password.slice(0, 200));
  }
  if (Object.keys(patch).length) await db().updateAdmin(admin.username, patch);
  return json({ ok: true });
});

export const DELETE = handler(async (request, ctx) => {
  const me = await requireAdmin(request, { superadmin: true });
  const admin = await target(ctx);
  if (admin.username === me.username) throw new HttpError(400, "Anda tidak bisa menghapus akun sendiri.");
  if (admin.role === "superadmin" && !(await otherSuperadmins(admin.username))) {
    throw new HttpError(400, "Harus ada minimal satu Super Admin.");
  }
  await db().deleteAdmin(admin.username);
  return json({ ok: true });
});
