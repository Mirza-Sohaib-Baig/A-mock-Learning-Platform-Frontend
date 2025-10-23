"use client";

import { Permission, Role, User } from "@/common/enums/role.enum";
import { httpClient } from "@/config/http-client";
import {
  adminMenues,
  instructorMenues,
  superadminMenues,
  userMenues,
} from "@/constants/menues";
import {
  canAccessOrganization,
  getUserOrganizationIds,
  hasPermission,
  isAdminRole,
  isInstructorRole,
  isLearnerRole,
  isSuperadminRole,
} from "@/lib/role-utils";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useSidebar } from "./use-sidebar";
import { useUser } from "./use-user";

interface AuthState {
  user: User | null;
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
  const pathname = usePathname();

  const [authState, setAuthState] = useState<AuthState>({
    user: null,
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
          const userData = res.data.data;

          // Validate user data structure
          if (
            !userData.userId ||
            !userData.roles ||
            !Array.isArray(userData.roles)
          ) {
            throw new Error("Invalid user data structure");
          }

          setUser(userData);

          // Set appropriate menu based on role hierarchy
          const primaryRole = getPrimaryRole(userData.roles);
          switch (primaryRole) {
            case Role.SuperAdmin:
              setMenues(superadminMenues);
              break;
            case Role.Admin:
              setMenues(adminMenues);
              break;
            case Role.Instructor:
              setMenues(instructorMenues);
              break;
            case Role.Learner:
            case Role.Student:
            case Role.StudentUpper:
              setMenues(userMenues);
              break;
            default:
              setMenues(userMenues);
          }

          setAuthState((prev) => ({
            ...prev,
            user: userData,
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
      clearUser();
      setAuthState({
        user: null,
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
          const userData = res.data.data;

          // Validate user data structure
          if (
            !userData.userId ||
            !userData.roles ||
            !Array.isArray(userData.roles)
          ) {
            throw new Error("Invalid user data structure");
          }

          setUser(userData);

          // Set appropriate menu based on role hierarchy
          const primaryRole = getPrimaryRole(userData.roles);
          switch (primaryRole) {
            case Role.SuperAdmin:
              setMenues(superadminMenues);
              break;
            case Role.Admin:
              setMenues(adminMenues);
              break;
            case Role.Instructor:
              setMenues(instructorMenues);
              break;
            case Role.Learner:
            case Role.Student:
            case Role.StudentUpper:
              setMenues(userMenues);
              break;
            default:
              setMenues(userMenues);
          }

          setAuthState((prev) => ({
            ...prev,
            user: userData,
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
  }, [pathname, setUser, setMenues]);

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

  return {
    ...authState,
    logout,
    fetchUser,
    checkAuth,
    // Role checking utilities
    isInstructor: () =>
      authState.user ? isInstructorRole(authState.user.roles) : false,
    isLearner: () =>
      authState.user ? isLearnerRole(authState.user.roles) : false,
    isSuperadmin: () =>
      authState.user ? isSuperadminRole(authState.user.roles) : false,
    isAdmin: () => (authState.user ? isAdminRole(authState.user.roles) : false),
    hasPermission: (permission: Permission) =>
      authState.user ? hasPermission(authState.user, permission) : false,
    canAccessOrganization: (organizationId: string) =>
      authState.user
        ? canAccessOrganization(authState.user, organizationId)
        : false,
    getUserOrganizationIds: () =>
      authState.user ? getUserOrganizationIds(authState.user) : [],
  };
}

/**
 * Helper function to get primary role
 */
function getPrimaryRole(roles: string[]): string {
  if (isSuperadminRole(roles)) return Role.SuperAdmin;
  if (isAdminRole(roles)) return Role.Admin;
  if (isInstructorRole(roles)) return Role.Instructor;
  if (isLearnerRole(roles)) return Role.Learner;
  return Role.User;
}
