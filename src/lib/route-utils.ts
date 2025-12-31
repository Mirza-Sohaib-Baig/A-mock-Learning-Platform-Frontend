/**
 * Utility functions for role-aware routing
 */

/**
 * Get the base exams path based on the current route
 * @param pathname - Current pathname from usePathname() or window.location.pathname
 * @returns Base path for exams (either "/admin/exams" or "/instructor/exams")
 */
export function getExamsBasePath(pathname?: string): string {
  if (typeof window !== "undefined") {
    const currentPath = pathname || window.location.pathname;
    if (currentPath.startsWith("/instructor")) {
      return "/instructor/exams";
    }
  }
  // Default to admin
  return "/admin/exams";
}

/**
 * Get the base resources path based on the current route
 * @param pathname - Current pathname from usePathname() or window.location.pathname
 * @returns Base path for resources (either "/admin/resources" or "/instructor/resources")
 */
export function getResourcesBasePath(pathname?: string): string {
  if (typeof window !== "undefined") {
    const currentPath = pathname || window.location.pathname;
    if (currentPath.startsWith("/instructor")) {
      return "/instructor/resources";
    }
  }
  // Default to admin
  return "/admin/resources";
}

/**
 * Get the base path (admin or instructor) based on the current route
 * @param pathname - Current pathname from usePathname() or window.location.pathname
 * @returns Base path (either "/admin" or "/instructor")
 */
export function getBasePath(pathname?: string): string {
  if (typeof window !== "undefined") {
    const currentPath = pathname || window.location.pathname;
    if (currentPath.startsWith("/instructor")) {
      return "/instructor";
    }
  }
  // Default to admin
  return "/admin";
}

