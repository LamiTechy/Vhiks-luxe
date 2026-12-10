import { auth } from "@/auth";
import { NextResponse, type NextRequest, type NextFetchEvent } from "next/server";

/**
 * /admin gate (Next 16 `proxy.ts`, runs on Node.js) — redirects signed-out
 * visitors to the login page. Real role checks also run server-side in every
 * admin layout/route (defense in depth: a forged cookie still fails
 * requireAdmin()).
 */
const handler = auth((req) => {
  const { pathname } = req.nextUrl;
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLogin = pathname === "/admin/login";

  if (isLogin) {
    if (req.auth?.user?.role === "admin") {
      return NextResponse.redirect(new URL("/admin", req.nextUrl));
    }
    return NextResponse.next();
  }

  if (isAdmin && req.auth?.user?.role !== "admin") {
    return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
  }

  return NextResponse.next();
});

/** Stale/undecryptable session cookie → same as signed-out, never a 500. */
export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  try {
    // auth() is typed as an app-route handler, but Next invokes it as
    // middleware (req, event) — the handler only reads `req`.
    return await handler(req, event as unknown as Parameters<typeof handler>[1]);
  } catch (err) {
    console.warn("[proxy] auth failed — treating as signed out:", err);
    if (req.nextUrl.pathname === "/admin/login") return NextResponse.next();
    return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/admin"],
};
