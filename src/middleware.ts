import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getAuthSecret } from "@/lib/auth-secret";

/**
 * Custom middleware (no NextAuth `auth()` wrapper).
 *
 * NextAuth's internal `reqWithEnvURL()` rewrites the request origin to `AUTH_URL` / `NEXTAUTH_URL`
 * when those env vars are set. If they contain a README placeholder (e.g. your-service.onrender.com),
 * every redirect goes to the wrong host and you see "Not Found" on the real Render URL.
 *
 * We validate the session with `getToken` on the **actual** incoming request URL instead.
 */
const protectedPaths = ["/dashboard"];
const authPaths = ["/login", "/register", "/forgot-password"];

export default async function middleware(req: NextRequest) {
  const secret = getAuthSecret();
  const isHttps = req.nextUrl.protocol === "https:";

  const token = await getToken({
    req,
    secret,
    secureCookie: isHttps,
  });

  const isLoggedIn = !!token;
  const { pathname } = req.nextUrl;

  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  const isAuthPage = authPaths.some((p) => pathname.startsWith(p));

  if (isProtected && !isLoggedIn) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (isAuthPage && isLoggedIn) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (
    pathname.startsWith("/dashboard/settings/users") &&
    token &&
    (token as { role?: string }).role !== "ADMIN"
  ) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard/settings";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
