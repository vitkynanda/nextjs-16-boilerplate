import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "./lib/auth";

const intlMiddleware = createMiddleware(routing);

// Routes yang memerlukan authentication
const protectedRoutes = ["/dashboard"];

// Public routes yang tidak memerlukan auth
const publicRoutes = ["/auth"];

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some((route) => pathname.startsWith(route));
}

function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some((route) => pathname.startsWith(route));
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Redirect root path ke /dashboard
  if (pathname === "/") {
    const dashboardUrl = new URL("/dashboard", request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  console.log(
    isProtectedRoute(pathname),
    await auth.api.getSession({
      headers: request.headers,
    })
  );

  if (isPublicRoute(pathname)) {
    return intlMiddleware(request);
  }

  if (isProtectedRoute(pathname)) {
    try {
      const session = await auth.api.getSession({
        headers: request.headers,
      });
      if (!session) {
        const signInUrl = new URL("/auth/sign-in", request.url);
        signInUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(signInUrl);
      }

      // Continue with intl middleware
      return intlMiddleware(request);
    } catch (error) {
      console.error("Middleware auth error:", error);
      // Redirect to sign in on error
      const signInUrl = new URL("/auth/sign-in", request.url);
      signInUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(signInUrl);
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
