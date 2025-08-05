"use client";

import { ReactNode, useCallback, useEffect, useState } from "react";
import { httpClient } from "@/config/http-client";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { toast } from "sonner";
import { Session as UserSession } from "@/types/session";
import { useSidebar } from "@/hooks/use-sidebar";
import { adminMenues, userMenues } from "@/constants/menues";

interface SessionState {
  user: UserSession | null;
  token: string | null;
  isLoading: boolean;
}

const authPages = ['/signin', '/signup', '/signup/onboarding', '/signup/get-started', '/signup/onboarding/guage-assesment'];

export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const setMenues = useSidebar(state => state.setMenues);
  const router = useRouter();
  const setUser = useUser(state => state.setUser);
  const [session, setSession] = useState<SessionState>({
    user: null,
    token: null,
    isLoading: true
  });

  const fetchUser = useCallback(async (token: string) => {
    try {
      const res = await httpClient.get("/auth/whoami");
      if (res.data.data) {
        setUser(res.data.data);
        setMenues(res.data.data.roles.includes('admin') ? adminMenues : userMenues);
        setSession(prev => ({ ...prev, user: res.data.data, isLoading: false }));
      }
    } catch (error: any) {
      console.error("Failed to fetch user:", error);
      console.error("Error response:", error?.response);
      console.error("Error status:", error?.response?.status);
      
      // Only logout on specific authentication errors, not all errors
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
        localStorage.removeItem("access_token");
        router.push('/signin');
      } else {
        // For other errors (500, network issues, etc.), don't logout
        console.warn("Non-authentication error during user fetch, not logging out:", error?.response?.status);
        setSession(prev => ({ ...prev, isLoading: false }));
      }
    }
  }, [setUser, router]);

  // Function to refresh token if needed
  const refreshTokenIfNeeded = useCallback(async () => {
    try {
      const token = localStorage.getItem("access_token");
      if (token) {
        // Check if token is about to expire (you might want to decode JWT to check expiration)
        // For now, we'll just try to fetch user data to see if token is still valid
        await fetchUser(token);
      }
    } catch (error) {
      console.error("Token refresh failed:", error);
    }
  }, [fetchUser]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("access_token");
    
    if (!token && !authPages.includes(pathname)) {
      toast.error("Authentication failed. Please sign in again.");
      router.push('/signin');
      return;
    }

    if (token) {
      setSession(prev => ({ ...prev, token }));
      // Set the token in axios defaults (this is now handled by the interceptor)
      fetchUser(token);
    } else {
      setSession(prev => ({ ...prev, isLoading: false }));
    }
  }, [pathname, fetchUser, router]);

  // Refresh token periodically (every 5 minutes)
  useEffect(() => {
    if (session.token) {
      const interval = setInterval(refreshTokenIfNeeded, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [session.token, refreshTokenIfNeeded]);

  // Don't render children while loading to prevent flash of unauthorized content
  if (session.isLoading) {
    return <div>Loading...</div>; // Consider using a proper loading component
  }

  return <>{children}</>;
}
