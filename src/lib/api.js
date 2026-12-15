import { compressImage } from "@/lib/compress-image";
/**
 * Browser-side access to the app's own API. The browser never talks to the
 * database directly: every read and write goes through /api, where the server
 * checks the session, the role and the input.
 */

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function call(method, path, body) {
  const init = { method, credentials: "same-origin", headers: {} };
  if (body instanceof FormData) init.body = body;
  else if (body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiError(0, "Tidak dapat terhubung ke server. Periksa koneksi Anda.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || "Terjadi kesalahan. Coba lagi.");
  return data;
}

const enc = encodeURIComponent;

export const api = {
  /* Public site */
  getSettings: () => call("GET", "/api/public/settings"),
  getBookingAvailability: () => call("GET", "/api/public/bookings"),
  addBooking: (booking) => call("POST", "/api/public/bookings", booking),
  payInvoice: (id, t, kind) => call("POST", `/api/public/invoice/${enc(id)}/pay`, { t, kind }),
  orderInvitation: (order) => call("POST", "/api/public/invitation-orders", order),
  /** Returns null when the invitation does not exist or is not live. */
  getInvitation: (slug) =>
    call("GET", `/api/public/invitations/${enc(slug)}`).catch((e) => {
      if (e.status === 404) return null;
      throw e;
    }),
  getWishes: (slug) => call("GET", `/api/public/invitations/${enc(slug)}/wishes`),
  addWish: (slug, wish) => call("POST", `/api/public/invitations/${enc(slug)}/wishes`, wish),

  /* Admin session */
  auth: {
    me: () => call("GET", "/api/auth/me"),
    login: (username, password) => call("POST", "/api/auth/login", { username, password }),
    logout: () => call("POST", "/api/auth/logout"),
  },

  /* Admin area (server checks the session and role on every call) */
  admin: {
    dashboard: () => call("GET", "/api/admin/dashboard"),
    getClients: () => call("GET", "/api/admin/clients"),
    addClient: (client) => call("POST", "/api/admin/clients", client),
    updateClient: (id, patch) => call("PATCH", `/api/admin/clients/${enc(id)}`, patch),
    deleteClient: (id) => call("DELETE", `/api/admin/clients/${enc(id)}`),
    getGuests: (clientId) => call("GET", `/api/admin/guests${clientId ? `?clientId=${enc(clientId)}` : ""}`),
    deleteGuest: (id) => call("DELETE", `/api/admin/guests/${enc(id)}`),
    getBookings: () => call("GET", "/api/admin/bookings"),
    updateBookingStatus: (id, status) => call("PATCH", `/api/admin/bookings/${enc(id)}`, { status }),
    deleteBooking: (id) => call("DELETE", `/api/admin/bookings/${enc(id)}`),
    getPayments: (bookingId) => call("GET", `/api/admin/bookings/${enc(bookingId)}/payments`),
    addPayment: (bookingId, p) => call("POST", `/api/admin/bookings/${enc(bookingId)}/payments`, p),
    updatePayment: (id, status) => call("PATCH", `/api/admin/payments/${enc(id)}`, { status }),
    deletePayment: (id) => call("DELETE", `/api/admin/payments/${enc(id)}`),
    uploadMusic: (file) => {
      const form = new FormData();
      form.append("file", file);
      return call("POST", "/api/admin/music", form);
    },
    analytics: (days) => call("GET", `/api/admin/analytics?days=${enc(days)}`),
    getErrors: () => call("GET", "/api/admin/errors"),
    updateError: (id, patch) => call("PATCH", `/api/admin/errors/${enc(id)}`, patch),
    clearResolvedErrors: () => call("DELETE", "/api/admin/errors"),
    getBackups: () => call("GET", "/api/admin/backups"),
    createBackup: () => call("POST", "/api/admin/backups"),
    backupLink: (name) => call("GET", `/api/admin/backups/${enc(name)}`),
    notifyStatus: () => call("GET", "/api/admin/notify"),
    notifyTest: () => call("POST", "/api/admin/notify"),
    getSettings: () => call("GET", "/api/admin/settings"),
    updateSettings: (settings) => call("PUT", "/api/admin/settings", settings),
    getUsers: () => call("GET", "/api/admin/users"),
    addUser: (user) => call("POST", "/api/admin/users", user),
    updateUser: (username, patch) => call("PATCH", `/api/admin/users/${enc(username)}`, patch),
    deleteUser: (username) => call("DELETE", `/api/admin/users/${enc(username)}`),
  },

  /* Client portal (PIN checked on the server, session in an httpOnly cookie) */
  portal: {
    /** Resolves to { client, guests }, { needsPin: true }, { archived: true }, or null when the portal does not exist. */
    load: (slug) =>
      call("GET", `/api/portal/${enc(slug)}`).catch((e) => {
        if (e.status === 401) return { needsPin: true };
        if (e.status === 410) return { archived: true };
        if (e.status === 404) return null;
        throw e;
      }),
    login: (slug, pin) => call("POST", `/api/portal/${enc(slug)}/login`, { pin }),
    logout: (slug) => call("POST", `/api/portal/${enc(slug)}/logout`),
    save: (slug, patch) => call("PATCH", `/api/portal/${enc(slug)}`, patch),
    upload: async (slug, file) => {
      const form = new FormData();
      form.append("file", await compressImage(file));
      return call("POST", `/api/portal/${enc(slug)}/upload`, form);
    },
  },
};
