import { NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyToken } from "@/lib/auth-token";

/**
 * First gate for the admin pages. The API routes check the session again on every
 * call (and re-read the account), so this is not the only line of defence.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;
  let session = null;
  try {
    session = await verifyToken(request.cookies.get(ADMIN_COOKIE)?.value, "admin");
  } catch {
    session = null; // misconfigured secret: fail closed
  }

  if (pathname.startsWith("/admin/login")) {
    return session ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  }
  if (!session) {
    const login = new URL("/admin/login", request.url);
    if (pathname !== "/admin") login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
