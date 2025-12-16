"use client";

import { useRouter } from "next/navigation";
import { usePermissions } from "@/hooks/use-permissions";
import { Button } from "@/components/ui/button";
import Link from "next/link";

/**
 * Unauthorized access page
 * Shown when user doesn't have required permissions
 * File: src/app/unauthorized/page.tsx
 */
export default function UnauthorizedPage() {
  const router = useRouter();
  const { getDashboardRoute } = usePermissions();

  const dashboardRoute = getDashboardRoute();

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="text-center max-w-md mx-auto p-8">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">403</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600 mb-6">
            You don't have the required permissions to access this page.
          </p>
        </div>

        <div className="space-y-4">
          {dashboardRoute ? (
            <Link href={dashboardRoute}>
              <Button className="w-full">
                Go to My Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/home">
              <Button className="w-full">
                Go to Home
              </Button>
            </Link>
          )}

          <Button
            variant="outline"
            className="w-full"
            onClick={() => router.back()}
          >
            Go Back
          </Button>

          <Link href="/signin">
            <Button variant="ghost" className="w-full">
              Sign In Again
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}


