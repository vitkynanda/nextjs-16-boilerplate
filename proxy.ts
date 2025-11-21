import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "./lib/auth";

const intlMiddleware = createMiddleware(routing);

const protectedRoutes = ["/dashboard"];

const authRoutes = ["/auth"];

function getPathnameWithoutLocale(pathname: string) {
  const locales = routing.locales;
  for (const locale of locales) {
    if (pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`) {
      return pathname.replace(`/${locale}`, "") || "/";
    }
  }
  return pathname;
}

function isAuthRoute(pathname: string): boolean {
  const cleanPath = getPathnameWithoutLocale(pathname);
  return authRoutes.some((route) => cleanPath.startsWith(route));
}

function isProtectedRoute(pathname: string): boolean {
  const cleanPath = getPathnameWithoutLocale(pathname);
  return protectedRoutes.some((route) => cleanPath.startsWith(route));
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Redirect root path ke /dashboard
  if (pathname === "/") {
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  const session = await auth.api.getSession({
    headers: request.headers,
  });

  const isAuth = isAuthRoute(pathname);
  const isProtected = isProtectedRoute(pathname);

  // Jika user sudah login dan mencoba akses halaman auth (sign-in, sign-up, etc), redirect ke dashboard
  if (isAuth && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Jika user belum login dan mencoba akses halaman protected, redirect ke sign-in
  if (isProtected && !session) {
    const signInUrl = new URL("/auth/sign-in", request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
