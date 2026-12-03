import { NextRequest, NextResponse } from "next/server";

import { canAccessPath, getFirstAvailableAppPath, normalizeSubscriptionTier } from "@/utils/access";

const protectedRoutes = ["/dashboard", "/blueprint", "/business", "/benchmarks", "/ai-coach", "/account"];

export function middleware(request: NextRequest) {
  const accessToken = request.cookies.get("sla-access-token")?.value;
  const { pathname } = request.nextUrl;
  const selectedBusinessId = request.cookies.get("sla-selected-business")?.value ?? null;
  const tierCookie = request.cookies.get("sla-tier")?.value;

  const profile = {
    userId: null,
    selectedBusinessId,
    tier: normalizeSubscriptionTier(tierCookie)
  } as const;

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  if (pathname === "/login" && accessToken) {
    return NextResponse.redirect(new URL(getFirstAvailableAppPath(profile), request.url));
  }

  if (isProtectedRoute && !accessToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (isProtectedRoute && accessToken && !canAccessPath(pathname, profile)) {
    return NextResponse.redirect(new URL(getFirstAvailableAppPath(profile), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/blueprint/:path*",
    "/business/:path*",
    "/benchmarks/:path*",
    "/ai-coach/:path*",
    "/account/:path*"
  ]
};
