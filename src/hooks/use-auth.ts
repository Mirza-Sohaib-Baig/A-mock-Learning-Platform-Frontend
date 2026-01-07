"use client";

import { Permission, Role, User } from "@/common/enums/role.enum";
import { httpClient } from "@/config/http-client";
import {
  adminMenues,
  instructorMenues,
  superadminMenues,
  userMenues,
} from "@/constants/menues";
import { generateMenuFromWhoami } from "@/lib/whoami-menu";
import {
  canAccessOrganization,
  getUserOrganizationIds,
  hasPermission,
  isAdminRole,
  isInstructorRole,
  isLearnerRole,
  isSuperadminRole,
} from "@/lib/role-utils";
import { getDashboardRoute, checkPermission } from "@/lib/permission-helpers";
import { getDashboardRouteFromWhoami } from "@/lib/whoami-permissions";
import { flattenWhoamiPermissionsToLegacy } from "@/lib/whoami-flatten";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useSidebar } from "./use-sidebar";
import { useUser } from "./use-user";
import { WhoamiResponse } from "@/types/whoami";
import type { AuthUser } from "@/types/auth";
import { getDefaultRole, sortRolesByPriority } from "@/lib/role-utils";

interface AuthState {
  user: User | null;
  whoamiUser: WhoamiResponse | null; // New whoami structure
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const authPages = ["/signin", "/signup", "/"];

export function useAuth() {
  const router = useRouter();
  const setUser = useUser((state) => state.setUser);
  const clearUser = useUser((state) => state.clearUser);
  const setMenues = useSidebar((state) => state.setMenues);
  const { selectedRoleId, setSelectedRoleId } = useSidebar();
  const pathname = usePathname();

  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    whoamiUser: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  /**
   * Fetch user data from backend and validate roles
   */
  const fetchUser = useCallback(
    async (token: string) => {
      try {
        const res = await httpClient.get("/auth/whoami");
        if (res.data.data) {
          const whoamiData: WhoamiResponse = res.data.data;

          // Validate user data structure
          if (
            !whoamiData.userId ||
            !whoamiData.roles ||
            !Array.isArray(whoamiData.roles)
          ) {
            throw new Error("Invalid user data structure");
          }

          // Convert whoami structure to old User structure for backward compatibility
          const userData: User = {
            userId: whoamiData.userId,
            email: whoamiData.email,
            username: whoamiData.username,
            roles: whoamiData.roles.map((r) => r.name),
            // Keep legacy flat permissions populated so existing guards work
            permissions: flattenWhoamiPermissionsToLegacy(whoamiData),
            userOrganizations: whoamiData.userOrganizations,
          };

          // Keep the global zustand user store in sync (components rely on it after refresh)
          const authUser: AuthUser = {
            userId: whoamiData.userId,
            email: whoamiData.email,
            username: whoamiData.username,
            image: "",
            roles: whoamiData.roles.map((r) => r.name),
            permissions: userData.permissions,
            access_token: token,
            userOrganizations: whoamiData.userOrganizations as any,
          };
          setUser(authUser);

          // Determine selected role ID
          let finalSelectedRoleId: string | null = selectedRoleId;
          
          // Check if stored role ID is still valid
          if (finalSelectedRoleId) {
            const roleExists = whoamiData.roles.some(r => r.id === finalSelectedRoleId);
            if (!roleExists) {
              finalSelectedRoleId = null; // Invalid role, reset
            }
          }
          
          // If no valid selected role, determine default based on priority
          if (!finalSelectedRoleId && whoamiData.roles.length > 0) {
            const defaultRole = getDefaultRole(whoamiData.roles);
            if (defaultRole) {
              finalSelectedRoleId = defaultRole.id;
              setSelectedRoleId(finalSelectedRoleId);
            }
          }

          // Generate menu based on new whoami permissions with selected role
          const dynamicMenu = generateMenuFromWhoami(whoamiData, finalSelectedRoleId);
          setMenues(dynamicMenu);

          setAuthState((prev) => ({
            ...prev,
            user: userData,
            whoamiUser: whoamiData,
            isLoading: false,
            isAuthenticated: true,
          }));
        }
      } catch (error: any) {
        console.error("Failed to fetch user:", error);

        if (error?.response?.status === 401) {
          toast.error("Authentication failed. Please sign in again.");
          localStorage.removeItem("access_token");
          setAuthState((prev) => ({
            ...prev,
            user: null,
            whoamiUser: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
          }));
          router.push("/signin");
        } else {
          setAuthState((prev) => ({
            ...prev,
            isLoading: false,
            isAuthenticated: false,
          }));
        }
      }
    },
    [setUser, setMenues, router]
  );

  /**
   * Logout user and clear all auth data
   */
  const logout = useCallback(() => {
    try {
      // Set flag to prevent auto-authentication on signin page
      sessionStorage.setItem("isLoggingOut", "true");

      // Clear all authentication state immediately
      localStorage.removeItem("access_token");
      localStorage.removeItem("hasMultipleRoles");
      localStorage.removeItem("selectedRoleId");
      clearUser();
      setAuthState({
        user: null,
        whoamiUser: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });

      // Clear axios authorization header
      if (httpClient.defaults.headers.common["Authorization"]) {
        delete httpClient.defaults.headers.common["Authorization"];
      }

      // Clear any other stored data
      sessionStorage.removeItem("isLoggingOut");

      console.log("User logged out successfully");

      // Redirect to signin page
      router.push("/signin");
    } catch (error) {
      console.error("Error during logout:", error);
      // Force clear everything even if there's an error
      localStorage.removeItem("access_token");
      localStorage.removeItem("hasMultipleRoles");
      localStorage.removeItem("selectedRoleId");
      sessionStorage.clear();
      router.push("/signin");
    }
  }, [clearUser, router]);

  /**
   * Check authentication status
   */
  const checkAuth = useCallback(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("access_token");

    console.log("pathname", pathname);

    // Don't redirect immediately, just set the state
    if (!token) {
      setAuthState((prev) => ({
        ...prev,
        isLoading: false,
        isAuthenticated: false,
      }));
      return;
    }

    // Don't auto-authenticate if user is on auth pages
    if (authPages.includes(pathname)) {
      setAuthState((prev) => ({
        ...prev,
        isLoading: false,
        isAuthenticated: false,
      }));
      return;
    }

    // If we have a token, try to fetch user data
    setAuthState((prev) => ({ ...prev, token }));

    const fetchUserData = async () => {
      try {
        const res = await httpClient.get("/auth/whoami");
        if (res.data.data) {
          const whoamiData: WhoamiResponse = res.data.data;

          // Validate user data structure
          if (
            !whoamiData.userId ||
            !whoamiData.roles ||
            !Array.isArray(whoamiData.roles)
          ) {
            throw new Error("Invalid user data structure");
          }

          // Convert whoami structure to old User structure for backward compatibility
          const userData: User = {
            userId: whoamiData.userId,
            email: whoamiData.email,
            username: whoamiData.username,
            roles: whoamiData.roles.map((r) => r.name),
            // Keep legacy flat permissions populated so existing guards work
            permissions: flattenWhoamiPermissionsToLegacy(whoamiData),
            userOrganizations: whoamiData.userOrganizations,
          };

          // Keep the global zustand user store in sync (components rely on it after refresh)
          const authUser: AuthUser = {
            userId: whoamiData.userId,
            email: whoamiData.email,
            username: whoamiData.username,
            image: "",
            roles: whoamiData.roles.map((r) => r.name),
            permissions: userData.permissions,
            access_token: token || "",
            userOrganizations: whoamiData.userOrganizations as any,
          };
          setUser(authUser);

          // Determine selected role ID
          let finalSelectedRoleId: string | null = selectedRoleId;
          
          // Check if stored role ID is still valid
          if (finalSelectedRoleId) {
            const roleExists = whoamiData.roles.some(r => r.id === finalSelectedRoleId);
            if (!roleExists) {
              finalSelectedRoleId = null; // Invalid role, reset
            }
          }
          
          // If no valid selected role, determine default based on priority
          if (!finalSelectedRoleId && whoamiData.roles.length > 0) {
            const defaultRole = getDefaultRole(whoamiData.roles);
            if (defaultRole) {
              finalSelectedRoleId = defaultRole.id;
              setSelectedRoleId(finalSelectedRoleId);
            }
          }

          // Generate menu based on new whoami permissions with selected role
          const dynamicMenu = generateMenuFromWhoami(whoamiData, finalSelectedRoleId);
          setMenues(dynamicMenu);

          setAuthState((prev) => ({
            ...prev,
            user: userData,
            whoamiUser: whoamiData,
            isLoading: false,
            isAuthenticated: true,
          }));
        }
      } catch (error: any) {
        console.error("Failed to fetch user data:", error);

        if (error?.response?.status === 401) {
          localStorage.removeItem("access_token");
          delete httpClient.defaults.headers.common["Authorization"];
        }

        setAuthState((prev) => ({
          ...prev,
          user: null,
          token: null,
          isLoading: false,
          isAuthenticated: false,
        }));
      }
    };

    fetchUserData();
  }, [pathname, setUser, setMenues, selectedRoleId, setSelectedRoleId]);

  // Initialize auth state only once
  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("access_token");

    // Only check auth if we're not in the middle of a logout process
    const isLoggingOut = sessionStorage.getItem("isLoggingOut");
    if (!isLoggingOut) {
      checkAuth();
    } else {
      // Clear the logout flag
      sessionStorage.removeItem("isLoggingOut");
    }
  }, [checkAuth]);

  /**
   * Get dashboard route based on user permissions
   * Uses new whoami permission structure
   */
  const getDashboardRouteForUser = (): string | null => {
    if (!authState.whoamiUser) return null;
    return getDashboardRouteFromWhoami(authState.whoamiUser, selectedRoleId);
  };

  /**
   * Check if user has permission (permission-based, not role-based)
   * Uses system.superadmin for bypass instead of role check
   */
  const hasPermissionCheck = (permission: string): boolean => {
    if (!authState.user?.permissions) return false;
    return checkPermission(authState.user.permissions, permission);
  };

  return {
    ...authState,
    logout,
    fetchUser,
    checkAuth,
    getDashboardRoute: getDashboardRouteForUser,
    // Permission-based checking (preferred)
    hasPermission: hasPermissionCheck,
    // Role checking utilities (kept for backward compatibility during migration)
    isInstructor: () =>
      authState.user ? isInstructorRole(authState.user.roles) : false,
    isLearner: () =>
      authState.user ? isLearnerRole(authState.user.roles) : false,
    isSuperadmin: () =>
      authState.user ? isSuperadminRole(authState.user.roles) : false,
    isAdmin: () => (authState.user ? isAdminRole(authState.user.roles) : false),
    canAccessOrganization: (organizationId: string) =>
      authState.user
        ? canAccessOrganization(authState.user, organizationId)
        : false,
    getUserOrganizationIds: () =>
      authState.user ? getUserOrganizationIds(authState.user) : [],
    // Expose whoamiUser for role selector
    whoamiUser: authState.whoamiUser,
    // Expose isLoading for loading states
    isLoading: authState.isLoading,
  };
}
