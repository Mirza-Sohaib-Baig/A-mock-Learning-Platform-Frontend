import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * Protected routes mapped to required dashboard permissions
 * Permission-based access control (not role-based)
 * 
 * Route mappings (5 main dashboard routes):
 * - /superadmin → dashboard.superadmin.view (may redirect to /admin - same UI)
 * - /admin → dashboard.admin.view OR dashboard.superadmin.view (both can access)
 * - /instructor → dashboard.instructor.view
 * - /coach → dashboard.coach.view
 * - /home → dashboard.learner.view
 * 
 * Note: Actual permission checking is done on the frontend since we can't
 * easily decode JWT in middleware without exposing secrets. The backend
 * validates permissions on each API call.
 */
const protectedRoutes = {
  "/superadmin": ["dashboard.superadmin.view"],
  "/admin": ["dashboard.admin.view", "dashboard.superadmin.view"],
  "/instructor": ["dashboard.instructor.view"],
  "/instructor/dashboard": ["dashboard.instructor.view"], // Legacy route, redirects to /instructor
  "/coach": ["dashboard.coach.view"],
  "/home": ["dashboard.learner.view"],
  "/profile": [
    "dashboard.superadmin.view",
    "dashboard.admin.view",
    "dashboard.instructor.view",
    "dashboard.coach.view",
    "dashboard.learner.view",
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

  // For protected routes, we'll let the frontend handle permission checking
  // since we can't easily decode JWT in middleware without exposing secrets
  // The backend will validate permissions on each API call
  // Frontend components (PermissionGuard) will check dashboard permissions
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
 