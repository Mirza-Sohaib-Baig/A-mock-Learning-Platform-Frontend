import { httpClient } from "@/config/http-client";
import { adminMenues, superadminMenues, userMenues } from "@/constants/menues";
import { isLearnerRole, isSuperadminRole } from "@/lib/role-utils";
import { Session as UserSession } from "@/types/session";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useSidebar } from "./use-sidebar";
import { useUser } from "./use-user";

interface AuthState {
  user: UserSession | null;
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

  const fetchUser = useCallback(
    async (token: string) => {
      try {
        const res = await httpClient.get("/auth/whoami");
        if (res.data.data) {
          const userData = res.data.data;
          setUser(userData);
          const isLearner = isLearnerRole(userData.roles);
          const isSuperadmin = isSuperadminRole(userData.roles);

          // Set appropriate menu based on role
          if (isLearner) {
            setMenues(userMenues);
          } else if (isSuperadmin) {
            setMenues(superadminMenues);
          } else {
            setMenues(adminMenues);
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

  const logout = useCallback(() => {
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

    // Redirect to signin page
    router.push("/signin");
  }, [clearUser, router]);

  const checkAuth = useCallback(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("access_token");

    if (!token) {
      setAuthState((prev) => ({
        ...prev,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      }));
      return false;
    }

    setAuthState((prev) => ({ ...prev, token }));
    return true;
  }, []);

  // Initialize auth state only once
  useEffect(() => {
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
          setUser(userData);
          const isLearner = isLearnerRole(userData.roles);
          const isSuperadmin = isSuperadminRole(userData.roles);

          // Set appropriate menu based on role
          if (isLearner) {
            setMenues(userMenues);
          } else if (isSuperadmin) {
            setMenues(superadminMenues);
          } else {
            setMenues(adminMenues);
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

        if (
          error?.response?.status === 401 ||
          error?.response?.status === 403
        ) {
          toast.error("Authentication failed. Please sign in again.");
          localStorage.removeItem("access_token");
          setAuthState((prev) => ({
            ...prev,
            user: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
          }));
          // Don't redirect here, let the component handle it
        } else {
          setAuthState((prev) => ({
            ...prev,
            isLoading: false,
            isAuthenticated: false,
          }));
        }
      }
    };

    fetchUserData();
  }, [pathname]); // Only depend on pathname, remove unstable dependencies

  return {
    ...authState,
    fetchUser,
    logout,
    checkAuth,
  };
}
