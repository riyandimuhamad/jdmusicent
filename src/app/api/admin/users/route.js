import { requireAdmin } from "@/server/guards";
import { db } from "@/server/db";
import { handler, json, readJson, HttpError } from "@/server/http";
import { hashPassword, MIN_PASSWORD } from "@/server/password";
import { required, ROLES } from "@/server/validate";

/** Admin accounts as shown in the UI: never the password hash. */
function view(a) {
  return { id: a.id, username: a.username, name: a.name, role: a.role, created_at: a.created_at };
}

export const GET = handler(async (request) => {
  await requireAdmin(request, { superadmin: true });
  return json((await db().listAdmins()).map(view));
});

export const POST = handler(async (request) => {
  await requireAdmin(request, { superadmin: true });
  const body = await readJson(request, 4000);
  const username = required(body.username, 40, "Username wajib diisi.").toLowerCase();
  if (!/^[a-z0-9._-]{3,40}$/.test(username)) throw new HttpError(400, "Username 3–40 karakter: huruf, angka, titik, - atau _.");
  if (typeof body.password !== "string" || body.password.length < MIN_PASSWORD) {
    throw new HttpError(400, `Password minimal ${MIN_PASSWORD} karakter.`);
  }
  if (await db().findAdmin(username)) throw new HttpError(409, "Username sudah digunakan.");
  const row = await db().insertAdmin({
    username,
    name: required(body.name, 80, "Nama wajib diisi."),
    role: ROLES.includes(body.role) ? body.role : "admin",
    password: await hashPassword(body.password.slice(0, 200)),
  });
  return json(view(row), { status: 201 });
});
