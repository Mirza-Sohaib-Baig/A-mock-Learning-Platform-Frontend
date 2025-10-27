import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

// Define protected routes and their required roles
const protectedRoutes = {
  "/admin": ["superadmin", "admin"],
  "/instructor": ["instructor", "admin", "superadmin"],
  "/instructor/dashboard": ["instructor", "admin", "superadmin"],
  "/home": ["learner", "student", "Student"],
  "/profile": [
    "user",
    "learner",
    "student",
    "instructor",
    "admin",
    "superadmin",
  ],
} as const;

// Public routes that don't require authentication
const publicRoutes = ["/signin", "/signup", "/", "/api/auth/login"] as const;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for public routes
  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Skip middleware for API routes (handled by backend)
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Skip middleware for static files
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  // Get token from cookies or Authorization header
  const token =
    request.cookies.get("access_token")?.value ||
    request.headers.get("authorization")?.replace("Bearer ", "");

  // If no token, redirect to signin
  if (!token) {
    const signinUrl = new URL("/signin", request.url);
    signinUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(signinUrl);
  }

  // For protected routes, we'll let the frontend handle role checking
  // since we can't easily decode JWT in middleware without exposing secrets
  // The backend will validate the token on each API call
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
